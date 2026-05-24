import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  username: text('username').notNull().unique(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  blogTitle: text('blog_title'),
  bio: text('bio'),
  createdAt: text('created_at').notNull(),
});

export const sessions = sqliteTable('sessions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  expiresAt: text('expires_at').notNull(),
  createdAt: text('created_at').notNull(),
});

export const posts = sqliteTable('posts', {
  id: text('id').primaryKey(),
  userId: text('user_id'),
  title: text('title').notNull().default(''),
  slug: text('slug').notNull().unique(),
  content: text('content').notNull().default(''),
  excerpt: text('excerpt'),
  status: text('status', { enum: ['draft', 'published'] }).notNull().default('draft'),
  type: text('type', { enum: ['post', 'note'] }).notNull().default('post'),
  tags: text('tags').notNull().default('[]'),
  series: text('series'),
  seriesOrder: integer('series_order'),
  views: integer('views').notNull().default(0),
  readingTime: integer('reading_time').notNull().default(0),
  publishedAt: text('published_at'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export type UserRow = typeof users.$inferSelect;
export type PostRow = typeof posts.$inferSelect;
export type NewPostRow = typeof posts.$inferInsert;
