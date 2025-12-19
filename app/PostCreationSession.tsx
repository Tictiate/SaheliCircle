import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

type Props = {
  onPost: (content: string) => void;
  onClose: () => void;
};

export default function PostCreationSession({ onPost, onClose }: Props) {
  const [postText, setPostText] = useState('');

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
            onPress={onClose}
          >
            <Text style={styles.buttonText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, { opacity: postText.trim() ? 1 : 0.6 }]}
            onPress={() => {
              if (postText.trim()) {
                onPost(postText.trim());
                setPostText('');
                onClose();
              }
            }}
            disabled={!postText.trim()}
          >
            <Text style={styles.buttonText}>Post</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#0008', justifyContent: 'center', alignItems: 'center', zIndex: 10 },
  modal: { backgroundColor: '#fff', borderRadius: 12, padding: 24, width: '85%' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 16, alignSelf: 'center' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 14, marginBottom: 16, minHeight: 100, textAlignVertical: 'top', fontSize: 16 },
  button: { backgroundColor: '#181818', borderRadius: 8, alignItems: 'center', padding: 14, marginTop: 8, minWidth: 90 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16, textAlign: 'center' },
});