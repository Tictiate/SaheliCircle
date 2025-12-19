 import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList, KeyboardAvoidingView, Platform } from 'react-native';

type Message = {
  id: string;
  from: string;
  text: string;
};

type ChatThread = {
  id: string;
  user: string;
  messages: Message[];
};

const initialChats: ChatThread[] = [
  {
    id: '1',
    user: 'Priya',
    messages: [
      { id: 'm1', from: 'Priya', text: 'Hi! I have a question about nutrition.' },
      { id: 'm2', from: 'You', text: 'Sure, Priya! What would you like to know?' },
      { id: 'm3', from: 'Priya', text: 'What are some good sources of iron?' },
    ],
  },
  {
    id: '2',
    user: 'Sara',
    messages: [
      { id: 'm1', from: 'Sara', text: 'Hello! Can you suggest some exercises for period pain?' },
      { id: 'm2', from: 'You', text: 'Absolutely! Yoga and walking are great options.' },
    ],
  },
];

export default function ChatScreen() {
  const [chats, setChats] = useState<ChatThread[]>(initialChats);
  const [activeChatId, setActiveChatId] = useState<string>(chats[0].id);
  const [input, setInput] = useState('');
  const flatListRef = useRef<FlatList>(null);

  const activeChat = chats.find(chat => chat.id === activeChatId);

  const handleSend = () => {
    if (!input.trim() || !activeChat) return;
    setChats(prev =>
      prev.map(chat =>
        chat.id === activeChatId
          ? {
              ...chat,
              messages: [
                ...chat.messages,
                { id: Date.now().toString(), from: 'You', text: input.trim() },
              ],
            }
          : chat
      )
    );
    setInput('');
  };

  // Scroll to bottom when messages change
  useEffect(() => {
    if (flatListRef.current && activeChat) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [activeChat?.messages.length]);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#fff' }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={80}
    >
      <View style={styles.container}>
        {/* Chat selector */}
        <View style={styles.chatList}>
          {chats.map(chat => (
            <TouchableOpacity
              key={chat.id}
              style={[
                styles.chatTab,
                activeChatId === chat.id && styles.activeChatTab,
              ]}
              onPress={() => setActiveChatId(chat.id)}
            >
              <Text
                style={[
                  styles.chatTabText,
                  activeChatId === chat.id && styles.activeChatTabText,
                ]}
              >
                {chat.user}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {/* Chat messages */}
        <FlatList
          ref={flatListRef}
          data={activeChat?.messages || []}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <View
              style={[
                styles.bubble,
                item.from === 'You' ? styles.right : styles.left,
              ]}
            >
              <Text style={styles.bubbleText}>
                <Text style={{ fontWeight: 'bold' }}>
                  {item.from === 'You' ? 'You' : item.from}
                  {': '}
                </Text>
                {item.text}
              </Text>
            </View>
          )}
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end', padding: 12 }}
        />
        {/* Input bar */}
        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="Type your reply..."
            returnKeyType="send"
            onSubmitEditing={handleSend}
          />
          <TouchableOpacity style={styles.sendBtn} onPress={handleSend}>
            <Text style={styles.sendText}>Send</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  chatList: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderColor: '#eee',
    backgroundColor: '#f9f9f9',
  },
  chatTab: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderBottomWidth: 2,
    borderColor: 'transparent',
  },
  activeChatTab: {
    borderColor: '#181818',
    backgroundColor: '#fff',
  },
  chatTabText: {
    fontWeight: '600',
    color: '#888',
    fontSize: 16,
  },
  activeChatTabText: {
    color: '#181818',
  },
  bubble: {
    padding: 10,
    marginVertical: 4,
    borderRadius: 18,
    maxWidth: '75%',
  },
  left: {
    alignSelf: 'flex-start',
    backgroundColor: '#efefef',
  },
  right: {
    alignSelf: 'flex-end',
    backgroundColor: '#dbf6e9',
  },
  bubbleText: { fontSize: 15 },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderColor: '#eee',
    backgroundColor: '#fff',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    fontSize: 15,
    marginRight: 8,
    backgroundColor: '#f9f9f9',
  },
  sendBtn: {
    backgroundColor: '#181818',
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  sendText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
});