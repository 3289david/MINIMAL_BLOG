import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

export const posts = sqliteTable('posts', {
  id: text('id').primaryKey(),
  title: text('title').notNull().default(''),
  slug: text('slug').notNull().unique(),
  content: text('content').notNull().default(''),
  excerpt: text('excerpt'),
  status: text('status', { enum: ['draft', 'published'] }).notNull().default('draft'),
  type: text('type', { enum: ['post', 'note'] }).notNull().default('post'),
  tags: text('tags').notNull().default('[]'),         // JSON array
  series: text('series'),
  seriesOrder: integer('series_order'),
  views: integer('views').notNull().default(0),
  readingTime: integer('reading_time').notNull().default(0),
  publishedAt: text('published_at'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export type PostRow = typeof posts.$inferSelect;
export type NewPostRow = typeof posts.$inferInsert;
