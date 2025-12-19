// src/types/firestore.d.ts

// User document
export interface User {
  role: "user" | "mentor" | "admin";
  approved?: boolean; // for mentors: set true by admin when approved
  displayName?: string;
  isAnonymous?: boolean;
  createdAt?: any; // Firestore Timestamp
  lastActiveAt?: any;
  meta?: {
    town?: string;
    languages?: string[];
    bio?: string;
  };
}

// Post document
export interface Post {
  authorId: string;
  text: string;
  images?: string[];
  createdAt?: any;
  updatedAt?: any;
  likesCount?: number;
  commentsCount?: number;
  visibility?: "public" | "mentors";
}

// Comment subcollection
export interface Comment {
  authorId: string;
  text: string;
  createdAt?: any;
}

// Chat document
export interface Chat {
  participants: string[]; // user ids
  lastMessage?: {
    text?: string;
    senderId?: string;
    createdAt?: any;
  };
  lastUpdatedAt?: any;
}

// Message subcollection
export interface Message {
  senderId: string;
  text?: string;
  type?: "text" | "image";
  readBy?: string[];
  createdAt?: any;
}

// Report document
export interface Report {
  reporterId?: string | null; // null if fully anonymous
  targetType: "post" | "user" | "comment" | "chat";
  targetId: string;
  description?: string;
  evidenceImages?: string[];
  status?: "open" | "in_review" | "resolved";
  assignedTo?: string | null;
  createdAt?: any;
  updatedAt?: any;
}

// Notification document
export interface Notification {
  recipientId: string;
  type: "like" | "comment" | "report" | "mentorMessage";
  payload?: { [key: string]: any }; // flexible payload (e.g., postId, senderId)
  seen?: boolean;
  createdAt?: any;
}
