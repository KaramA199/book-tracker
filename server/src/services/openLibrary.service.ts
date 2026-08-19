const SEARCH_URL = "https://openlibrary.org/search.json";
const TRENDING_URL = "https://openlibrary.org/trending/daily.json";
const COVER_BASE_URL = "https://covers.openlibrary.org/b/id";

export interface OpenLibrarySearchResult {
  olKey: string;
  title: string;
  author: string | null;
  coverUrl: string | null;
  publishYear: number | null;
  genre: string | null;
}

interface OpenLibraryDoc {
  key: string;
  title: string;
  author_name?: string[];
  cover_i?: number;
  first_publish_year?: number;
  subject?: string[];
}

interface OpenLibrarySearchResponse {
  docs: OpenLibraryDoc[];
}

interface OpenLibraryTrendingResponse {
  works: OpenLibraryDoc[];
}

function normalizeDoc(doc: OpenLibraryDoc): OpenLibrarySearchResult {
  return {
    olKey: doc.key,
    title: doc.title,
    author: doc.author_name?.join(", ") ?? null,
    coverUrl: doc.cover_i ? `${COVER_BASE_URL}/${doc.cover_i}-M.jpg` : null,
    publishYear: doc.first_publish_year ?? null,
    genre: doc.subject?.[0] ?? null,
  };
}

export async function searchBooks(query: string, limit = 100): Promise<OpenLibrarySearchResult[]> {
  const url = new URL(SEARCH_URL);
  url.searchParams.set("q", query);
  url.searchParams.set("fields", "key,title,author_name,cover_i,first_publish_year,subject");
  url.searchParams.set("limit", String(limit));

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Open Library search failed with status ${response.status}`);
  }

  const data = (await response.json()) as OpenLibrarySearchResponse;

  return data.docs.map(normalizeDoc);
}

export async function getTrendingBooks(limit = 100): Promise<OpenLibrarySearchResult[]> {
  const url = new URL(TRENDING_URL);
  url.searchParams.set("fields", "key,title,author_name,cover_i,first_publish_year,subject");
  url.searchParams.set("limit", String(limit));

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Open Library trending fetch failed with status ${response.status}`);
  }

  const data = (await response.json()) as OpenLibraryTrendingResponse;

  return data.works.map(normalizeDoc);
}
