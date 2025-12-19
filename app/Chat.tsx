import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

type Msg = { id: number; from: "me" | "them"; text: string; time?: string };

const AI_CACHE_KEY = "sahelicircle_chat_ai";
const MENTOR_CACHE_KEY = "sahelicircle_chat_mentor";
const MAX_CACHE_MESSAGES = 20;

const AI_API_URL = `${process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, "") || "http://10.93.88.159:3001"}/ai`;

const aiConversationInit: Msg[] = [
  { id: 1, from: "them", text: "This is the AI chatbot template", time: "9:41 AM" },
  { id: 2, from: "me", text: "Hi AI!" },
  { id: 3, from: "them", text: "Hello! How can I help you today?" },
];

const mentorConversationInit: Msg[] = [
  { id: 1, from: "them", text: "This is the mentor chat template", time: "10:00 AM" },
  { id: 2, from: "me", text: "Hi Mentor!" },
  { id: 3, from: "them", text: "Hi! What would you like to discuss?" },
];

const SYSTEM_PROMPT = `
You are SaheliCircle — a compassionate, safety-first assistant for women in small towns.
Guidelines:
- Keep replies short (2–5 sentences), warm and practical.
- Match the user's language (Hindi/Marathi/English/Hinglish).
- Avoid medical/legal claims; suggest small, doable next steps.
- If crisis (self-harm, domestic violence, trafficking), suggest immediate safety steps:
  1) Move to a safe place if possible
  2) Call a trusted person
  3) Call 181 (Women Helpline India) or 100 (Police).
`;

const looksLikeCrisis = (t: string) => {
  const x = t.toLowerCase();
  return ["suicide", "kill myself", "self harm", "आत्महत्या", "सुसाइड"].some((k) => x.includes(k));
};

const toModelMessages = (conv: Msg[]) => {
  const recent = conv.slice(-10);
  const base = [{ role: "system" as const, content: SYSTEM_PROMPT }];
  const mapped = recent.map((m) => ({
    role: m.from === "me" ? ("user" as const) : ("assistant" as const),
    content: m.text,
  }));
  return [...base, ...mapped];
};

export default function ChatScreen() {
  const [chatType, setChatType] = useState<"ai" | "mentor">("ai");
  const [aiConversation, setAiConversation] = useState<Msg[]>(aiConversationInit);
  const [mentorConversation, setMentorConversation] = useState<Msg[]>(mentorConversationInit);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollViewRef = useRef<ScrollView | null>(null);
  const saveTimeoutRef = useRef<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // load saved chat on mount or when switching tabs
  useEffect(() => {
    (async () => {
      try {
        const key = chatType === "ai" ? AI_CACHE_KEY : MENTOR_CACHE_KEY;
        const raw = await AsyncStorage.getItem(key);
        if (raw) {
          if (chatType === "ai") setAiConversation(JSON.parse(raw));
          else setMentorConversation(JSON.parse(raw));
        }
      } catch (err) {
        console.warn("Failed to load chat cache", err);
      }
    })();
  }, [chatType]);

  const persistConversation = (type: "ai" | "mentor", conv: Msg[]) => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    // @ts-ignore
    saveTimeoutRef.current = setTimeout(async () => {
      try {
        const key = type === "ai" ? AI_CACHE_KEY : MENTOR_CACHE_KEY;
        await AsyncStorage.setItem(key, JSON.stringify(conv.slice(-MAX_CACHE_MESSAGES)));
      } catch (err) {
        console.warn("persist error", err);
      }
    }, 400);
  };

  const conversation = chatType === "ai" ? aiConversation : mentorConversation;
  const setConversation = chatType === "ai" ? setAiConversation : setMentorConversation;

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [conversation]);

  // 🧹 CLEAR CHAT FUNCTION
  const clearChat = async () => {
    Alert.alert("Clear chat?", "This will delete all messages for this chat.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "OK",
        onPress: async () => {
          try {
            if (chatType === "ai") {
              await AsyncStorage.removeItem(AI_CACHE_KEY);
              setAiConversation([]);
            } else {
              await AsyncStorage.removeItem(MENTOR_CACHE_KEY);
              setMentorConversation([]);
            }
          } catch (err) {
            console.warn("Failed to clear chat", err);
          }
        },
      },
    ]);
  };

  const callAi = async (conv: Msg[]): Promise<string> => {
    const messages = toModelMessages(conv);

    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    const body = {
      model: "qwen/qwen-2.5-7b-instruct",
      messages,
      temperature: 0.6,
      max_tokens: 400,
    };

    // timeout to prevent hanging
    const timeout = setTimeout(() => abortRef.current?.abort(), 30000);

    try {
      const res = await fetch(AI_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: abortRef.current.signal,
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: { reply?: string } = await res.json();
      return data.reply ?? "";
    } finally {
      clearTimeout(timeout);
      abortRef.current = null;
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    let outgoing = input.trim();
    if (chatType === "ai" && looksLikeCrisis(outgoing)) {
      outgoing =
        "Your safety matters most. If you can, move to a safe place, contact someone you trust, and call 181 (Women Helpline India) or 100 now.\n\n" +
        outgoing;
    }

    const userMsg: Msg = {
      id: Date.now(),
      from: "me",
      text: outgoing,
      time: new Date().toLocaleTimeString(),
    };
    const updated = [...conversation, userMsg];

    setConversation(updated);
    persistConversation(chatType, updated);
    setInput("");

    if (chatType === "mentor") return;

    setLoading(true);
    try {
      const reply = await callAi(updated);
      const aiMsg: Msg = {
        id: Date.now() + 1,
        from: "them",
        text: reply || "…",
        time: new Date().toLocaleTimeString(),
      };
      const withReply = [...updated, aiMsg];
      setConversation(withReply);
      persistConversation(chatType, withReply);
    } catch (e: any) {
      if (e.name !== "AbortError") {
        console.error("AI error:", e);
        const errMsg: Msg = { id: Date.now() + 2, from: "them", text: "⚠️ Something went wrong. Try again." };
        setConversation([...updated, errMsg]);
        persistConversation(chatType, [...updated, errMsg]);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={80}>
      <View style={styles.container}>
        <View style={styles.switchRow}>
          <TouchableOpacity
            style={[styles.switchBtn, chatType === "ai" && styles.activeBtn]}
            onPress={() => setChatType("ai")}
          >
            <Text style={[styles.switchText, chatType === "ai" && styles.activeText]}>Chat with AI</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.switchBtn, chatType === "mentor" && styles.activeBtn]}
            onPress={() => setChatType("mentor")}
          >
            <Text style={[styles.switchText, chatType === "mentor" && styles.activeText]}>Chat with Mentor</Text>
          </TouchableOpacity>
        </View>

        {/* Header with Clear button */}
        <View style={styles.headerRow}>
          <Text style={styles.header}>{chatType === "ai" ? "AI Chatbot" : "Mentor Chat"}</Text>
          <TouchableOpacity onPress={clearChat}>
            <Text style={styles.clearText}>Clear</Text>
          </TouchableOpacity>
        </View>

        <ScrollView ref={scrollViewRef} style={styles.chatArea} contentContainerStyle={{ paddingBottom: 14 }} keyboardShouldPersistTaps="handled">
          {conversation.map((m) => (
            <View key={m.id} style={[styles.bubble, m.from === "me" ? styles.right : styles.left]}>
              <Text style={styles.bubbleText}>{m.text}</Text>
              {!!m.time && <Text style={styles.timeText}>{m.time}</Text>}
            </View>
          ))}

          {loading && chatType === "ai" && (
            <View style={[styles.bubble, styles.left]}>
              <Text style={styles.bubbleText}>AI is typing…</Text>
            </View>
          )}
        </ScrollView>

        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="Type your message..."
            returnKeyType="send"
            onSubmitEditing={handleSend}
            editable={!loading}
          />
          <TouchableOpacity style={[styles.sendBtn, loading && { opacity: 0.6 }]} onPress={handleSend} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.sendText}>Send</Text>}
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", paddingTop: 40 },
  switchRow: { flexDirection: "row", justifyContent: "center", marginBottom: 10 },
  switchBtn: { paddingVertical: 8, paddingHorizontal: 20, borderRadius: 20, backgroundColor: "#eee", marginHorizontal: 5 },
  activeBtn: { backgroundColor: "#181818" },
  switchText: { color: "#181818", fontWeight: "600" },
  activeText: { color: "#fff" },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginHorizontal: 20, marginVertical: 10 },
  header: { fontWeight: "bold", fontSize: 18 },
  clearText: { color: "#d00", fontSize: 14, fontWeight: "600" },
  chatArea: { flex: 1, padding: 10 },
  bubble: { padding: 10, marginVertical: 6, borderRadius: 18, maxWidth: "75%" },
  left: { alignSelf: "flex-start", backgroundColor: "#efefef" },
  right: { alignSelf: "flex-end", backgroundColor: "#dbf6e9" },
  bubbleText: { fontSize: 15 },
  timeText: { fontSize: 11, opacity: 0.6, marginTop: 4 },
  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderColor: "#eee",
    backgroundColor: "#fff",
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    fontSize: 15,
    marginRight: 8,
    backgroundColor: "#f9f9f9",
  },
  sendBtn: { backgroundColor: "#181818", borderRadius: 20, paddingHorizontal: 18, paddingVertical: 8 },
  sendText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
});
