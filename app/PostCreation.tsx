import { NavigationProp, ParamListBase, useNavigation } from '@react-navigation/native';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { db } from '../utils/firebase/firebase';

type RootStackParamList = ParamListBase & {
  SocialFeedScreen: undefined;
};

const CreatePostScreen: React.FC = () => {
  const [postText, setPostText] = useState<string>('');
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  const handleSubmit = async () => {
    if (!postText.trim()) {
      Alert.alert("Error", "Please enter some text");
      return;
    }

    try {
      const postsRef = collection(db, 'posts');
      await addDoc(postsRef, {
        content: postText.trim(), // <-- use 'content' instead of 'text'
        createdAt: serverTimestamp(),
        type: 'general',
        userId: 'anonymous-user'
      });

      setPostText('');
      navigation.navigate('SocialFeedScreen');
    } catch (err) {
      console.error("Error creating post:", err);
      Alert.alert("Error", "Could not create post. Please try again.");
    }
  };

  return (
    <View style={styles.overlay}>
      <View style={styles.modal}>
        <Text style={styles.title}>Create a Post</Text>
        <TextInput
          placeholder="What's on your mind?"
          style={styles.input}
          value={postText}
          onChangeText={setPostText}
          multiline
          maxLength={500}
        />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: '#888' }]}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.buttonText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, { opacity: postText.trim() ? 1 : 0.6 }]}
            onPress={handleSubmit}
            disabled={!postText.trim()}
          >
            <Text style={styles.buttonText}>Post</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#0008', justifyContent: 'center', alignItems: 'center', zIndex: 10 },
  modal: { backgroundColor: '#fff', borderRadius: 12, padding: 24, width: '85%' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 16, alignSelf: 'center' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 14, marginBottom: 16, minHeight: 100, textAlignVertical: 'top', fontSize: 16 },
  button: { backgroundColor: '#181818', borderRadius: 8, alignItems: 'center', padding: 14, marginTop: 8, minWidth: 90 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16, textAlign: 'center' },
});

export default CreatePostScreen;