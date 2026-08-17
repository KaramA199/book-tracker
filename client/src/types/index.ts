export type ShelfStatus = "WANT_TO_READ" | "READING" | "FINISHED";
export type BookSource = "OPEN_LIBRARY" | "CUSTOM";

export interface User {
  id: number;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
  themePreference: string;
  fontPreference: string;
  createdAt?: string;
}

export interface BookCover {
  id: number;
  url: string;
  isPrimary: boolean;
}

export interface Book {
  id: number;
  source: BookSource;
  title: string;
  author: string | null;
  publishYear: number | null;
  genre: string | null;
  covers: BookCover[];
}

export interface BookEntry {
  id: number;
  shelfStatus: ShelfStatus;
  rating: number | null;
  notes: string | null;
  dateAdded: string;
  dateFinished: string | null;
  book: Book;
}

export interface OpenLibraryResult {
  olKey: string;
  title: string;
  author: string | null;
  coverUrl: string | null;
  publishYear: number | null;
  genre: string | null;
}

export interface Stats {
  totalRead: number;
  readPerYear: { year: number; count: number }[];
  readPerMonth: { yearMonth: string; count: number }[];
  genreBreakdown: { genre: string; count: number }[];
  averageRating: number | null;
}
