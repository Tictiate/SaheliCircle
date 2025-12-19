import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { FlatList, Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { db } from '../utils/firebase/firebase';
import PostCreationSession from './PostCreationSession';

type RootStackParamList = {
  SocialFeedScreen: undefined;
  PostCreation: undefined;
  Chat: undefined;
  ActivitesScreen: undefined;
  MentorLogin: undefined;
};

type Comment = { id: string; user: string; text: string };
type FeedPost = {
  id: string;
  userId: string;
  group: string;
  time: string;
  imageUrl: string;
  content: string;
  likes: string[];
  commentCount: number;
  comments: Comment[];
};

const initialFeedData: FeedPost[] = [
  {
    id: '1',
    userId: 'Priya',
    group: 'Women\'s Health',
    time: '2 min ago',
    imageUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9',
    content: 'Did you know regular exercise can help reduce period pain? What are your favorite workouts?',
    likes: [],
    commentCount: 2,
    comments: [
      { id: 'c1', user: 'Asha', text: 'Yoga helps me a lot!' },
      { id: 'c2', user: 'Meera', text: 'Walking is my go-to.' }
    ]
  },
  {
    id: '2',
    userId: 'Sara',
    group: 'Nutrition',
    time: '10 min ago',
    imageUrl: '',
    content: 'What are some iron-rich foods you include in your diet?',
    likes: [],
    commentCount: 1,
    comments: [
      { id: 'c3', user: 'Nina', text: 'Spinach and lentils!' }
    ]
  }
];

export default function SocialFeedScreen() {
  const [feedData, setFeedData] = useState<FeedPost[]>(initialFeedData);
  const [commentInput, setCommentInput] = useState('');
  const [activePostId, setActivePostId] = useState<string | null>(null);
  const [showPostModal, setShowPostModal] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const loadPosts = async () => {
      try {
        const q = query(collection(db, 'posts'), orderBy('time', 'desc'));
        const querySnapshot = await getDocs(q);
        
        const posts = querySnapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            userId: data.userId || 'Anonymous',
            group: data.group || 'General',
            time: 'Just now',
            imageUrl: data.imageUrl || '',
            content: data.content || '',
            likes: Array.isArray(data.likes) ? data.likes : [],
            commentCount: Array.isArray(data.comments) ? data.comments.length : 0,
            comments: Array.isArray(data.comments) ? data.comments : [],
          } as FeedPost;
        });

        setFeedData(posts);
      } catch (error) {
        console.error("Error fetching posts:", error);
      }
    };
    loadPosts();
  }, []);

  // Like handler
  const handleLike = (postId: string) => {
    setFeedData(prev =>
      prev.map(post =>
        post.id === postId && !post.likes.includes('You')
          ? { ...post, likes: [...post.likes, 'You'] }
          : post
      )
    );
  };

  // Comment handler
  const handleAddComment = (postId: string) => {
    if (!commentInput.trim()) return;
    setFeedData(prev =>
      prev.map(post =>
        post.id === postId
          ? {
              ...post,
              comments: [...post.comments, { id: Date.now().toString(), user: 'You', text: commentInput }],
              commentCount: post.commentCount + 1
            }
          : post
      )
    );
    setCommentInput('');
    setActivePostId(null);
  };

  // Add this function:
  const addLocalPost = (content: string) => {
    const newPost: FeedPost = {
      id: Date.now().toString(),
      userId: 'You',
      group: 'General',
      time: 'Just now',
      imageUrl: '',
      content,
      likes: [],
      commentCount: 0,
      comments: [],
    };
    setFeedData(prev => [newPost, ...prev]);
  };

  const renderItem = ({ item }: { item: FeedPost }) => (
    <View style={styles.postContainer}>
      <View style={styles.postHeader}>
        <Text style={styles.author}>{item.userId || 'Anonymous'}</Text>
        <Text style={styles.meta}> in {item.group || 'General'} · {item.time || 'Just now'}</Text>
      </View>
      {item.imageUrl ? (
        <Image source={{ uri: item.imageUrl }} style={styles.postImg} />
      ) : null}
      <Text style={styles.description}>{item.content}</Text>
      <View style={styles.postFooter}>
        <TouchableOpacity style={styles.iconRow} onPress={() => handleLike(item.id)}>
          <Ionicons name="heart-outline" size={18} />
          <Text style={styles.iconText}>{item.likes.length} likes</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.iconRow}
          onPress={() => setActivePostId(activePostId === item.id ? null : item.id)}
        >
          <Ionicons name="chatbubble-outline" size={18} />
          <Text style={styles.iconText}>{item.commentCount} comments</Text>
        </TouchableOpacity>
      </View>
      {/* Show comments */}
      {item.comments && item.comments.length > 0 && (
        <View style={{ marginTop: 8 }}>
          {item.comments.map((c) => (
            <Text key={c.id} style={{ fontSize: 13, color: '#444', marginBottom: 2 }}>
              <Text style={{ fontWeight: 'bold' }}>{c.user}: </Text>
              {c.text}
            </Text>
          ))}
        </View>
      )}
      {/* Comment input */}
      {activePostId === item.id && (
        <View style={{ flexDirection: 'row', marginTop: 8 }}>
          <TextInput
            style={{
              flex: 1,
              borderWidth: 1,
              borderColor: '#ccc',
              borderRadius: 8,
              padding: 6,
              fontSize: 14,
              marginRight: 8
            }}
            placeholder="Add a comment..."
            value={commentInput}
            onChangeText={setCommentInput}
          />
          <TouchableOpacity onPress={() => handleAddComment(item.id)}>
            <Text style={{ color: '#181818', fontWeight: 'bold', padding: 8 }}>Post</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  return (
    <>
      <View style={styles.container}>
        <FlatList
          data={feedData}
          renderItem={renderItem}
          keyExtractor={item => item.id}
        />
        <View style={styles.navBar}>
          <TouchableOpacity onPress={() => router.push('/SocialFeedScreen')}>
            <Ionicons name="home" size={24} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowPostModal(true)}>
            <Ionicons name="add-circle-outline" size={24} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/Chat')}>
            <Ionicons name="chatbubbles-outline" size={24} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/ActivitesScreen')}>
            <Ionicons name="notifications" size={24} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/MentorLogin')}>
            <Ionicons name="person-outline" size={24} />
          </TouchableOpacity>
        </View>
      </View>
      {showPostModal && (
        <PostCreationSession
          onPost={addLocalPost}
          onClose={() => setShowPostModal(false)}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  postContainer: { padding: 16, borderBottomWidth: 1, borderColor: '#eee' },
  postHeader: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 8 },
  author: { fontWeight: 'bold', fontSize: 14 },
  meta: { color: '#888', fontSize: 12, marginLeft: 4 },
  postImg: { width: '100%', height: 170, borderRadius: 8, marginBottom: 8 },
  description: { marginBottom: 8, fontSize: 15 },
  postFooter: { flexDirection: 'row', justifyContent: 'flex-start', marginTop: 4 },
  iconRow: { flexDirection: 'row', alignItems: 'center', marginRight: 16 },
  iconText: { marginLeft: 4, fontSize: 13 },
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderColor: '#eee',
    backgroundColor: '#fff',
  },
});
