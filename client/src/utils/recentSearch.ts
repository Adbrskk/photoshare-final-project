import type { User } from '../types';

const RECENT_KEY = 'ichgram_recent_searches';

export type RecentUser = Pick<User, 'username' | 'fullName' | 'avatar'> & {
  _id?: string;
  id?: string;
};

export function loadRecentSearches(): RecentUser[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveRecentSearch(user: RecentUser) {
  const list = loadRecentSearches().filter((u) => u.username !== user.username);
  list.unshift(user);
  localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 5)));
}
