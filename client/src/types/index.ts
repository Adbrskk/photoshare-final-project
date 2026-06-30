export interface User {
  id?: string;
  _id?: string;
  username: string;
  email: string;
  fullName: string;
  bio?: string;
  website?: string;
  avatar?: string;
  postsCount?: number;
  followersCount?: number;
  followingCount?: number;
  isFollowing?: boolean;
}

export interface Post {
  _id: string;
  author: User;
  image: string;
  caption: string;
  likesCount?: number;
  commentsCount?: number;
  isLiked?: boolean;
  isFollowingAuthor?: boolean;
  createdAt: string;
  recentComment?: { username: string; text: string } | null;
}

export interface Comment {
  _id: string;
  user: User;
  text: string;
  createdAt: string;
}

export interface Notification {
  _id: string;
  sender: User;
  type: 'like' | 'comment' | 'follow';
  post?: { _id?: string; image: string };
  read: boolean;
  createdAt: string;
}

export interface Message {
  _id: string;
  sender: User;
  receiver: User;
  text: string;
  createdAt: string;
}
