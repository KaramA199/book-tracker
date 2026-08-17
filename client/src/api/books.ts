import { apiFetch } from "./client";
import type { BookEntry, OpenLibraryResult, ShelfStatus } from "@/types";

export function searchBooks(q: string): Promise<OpenLibraryResult[]> {
  return apiFetch<OpenLibraryResult[]>(`/api/books/search?q=${encodeURIComponent(q)}`);
}

export function getTrendingBooks(): Promise<OpenLibraryResult[]> {
  return apiFetch<OpenLibraryResult[]>("/api/books/trending");
}

export function listLibrary(shelf?: ShelfStatus): Promise<BookEntry[]> {
  const query = shelf ? `?shelf=${shelf}` : "";
  return apiFetch<BookEntry[]>(`/api/books${query}`);
}

export interface AddBookInput {
  olKey: string;
  title: string;
  author?: string | null;
  coverUrl?: string | null;
  publishYear?: number | null;
  genre?: string | null;
  shelfStatus?: ShelfStatus;
}

export function addBook(data: AddBookInput): Promise<BookEntry> {
  return apiFetch<BookEntry>("/api/books", { method: "POST", body: data });
}

export interface AddCustomBookInput {
  title: string;
  author?: string;
  genre?: string;
  thumbnail?: File;
}

export function addCustomBook(data: AddCustomBookInput): Promise<BookEntry> {
  const form = new FormData();
  form.append("title", data.title);
  if (data.author) form.append("author", data.author);
  if (data.genre) form.append("genre", data.genre);
  if (data.thumbnail) form.append("thumbnail", data.thumbnail);
  return apiFetch<BookEntry>("/api/books/custom", { method: "POST", body: form });
}

export function getEntry(id: number): Promise<BookEntry> {
  return apiFetch<BookEntry>(`/api/books/${id}`);
}

export interface UpdateEntryInput {
  shelfStatus?: ShelfStatus;
  rating?: number | null;
  notes?: string | null;
  dateFinished?: string | null;
}

export function updateEntry(id: number, data: UpdateEntryInput): Promise<BookEntry> {
  return apiFetch<BookEntry>(`/api/books/${id}`, { method: "PATCH", body: data });
}

export function deleteEntry(id: number): Promise<void> {
  return apiFetch<void>(`/api/books/${id}`, { method: "DELETE" });
}
