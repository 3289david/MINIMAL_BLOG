export type PostStatus = 'draft' | 'published';
export type PostType = 'post' | 'note';

export interface User {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  blogTitle: string | null;
  bio: string | null;
  createdAt: string;
}

export interface Post {
  id: string;
  userId: string | null;
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  status: PostStatus;
  type: PostType;
  tags: string[];
  series: string | null;
  seriesOrder: number | null;
  views: number;
  readingTime: number;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PostSummary {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  type: PostType;
  tags: string[];
  series: string | null;
  seriesOrder: number | null;
  views: number;
  readingTime: number;
  publishedAt: string | null;
  createdAt: string;
}

export interface Tag {
  name: string;
  count: number;
}

export interface Series {
  name: string;
  posts: PostSummary[];
}

export interface CreatePostInput {
  title: string;
  content: string;
  excerpt?: string;
  status: PostStatus;
  type: PostType;
  tags: string[];
  series?: string;
  seriesOrder?: number;
}

export interface UpdatePostInput extends Partial<CreatePostInput> {
  id: string;
}
