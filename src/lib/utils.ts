import { nanoid } from 'nanoid';
import slugify from 'slugify';
import { format, formatDistanceToNow, parseISO } from 'date-fns';

export function generateId(): string {
  return nanoid(12);
}

export function generateSlug(title: string): string {
  if (!title.trim()) {
    return nanoid(8).toLowerCase();
  }
  return slugify(title, {
    lower: true,
    strict: true,
    trim: true,
  });
}

export function formatDate(dateString: string): string {
  try {
    return format(parseISO(dateString), 'MMM d, yyyy');
  } catch {
    return dateString;
  }
}

export function formatRelativeDate(dateString: string): string {
  try {
    return formatDistanceToNow(parseISO(dateString), { addSuffix: true });
  } catch {
    return dateString;
  }
}

export function now(): string {
  return new Date().toISOString();
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function parseTags(tagsJson: string): string[] {
  try {
    const parsed = JSON.parse(tagsJson);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function stringifyTags(tags: string[]): string {
  return JSON.stringify(tags);
}
