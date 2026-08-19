import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search as SearchIcon, Loader2, PlusCircle, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SearchResultCard } from "@/components/books/SearchResultCard";
import { CustomBookForm } from "@/components/books/CustomBookForm";
import { Pagination } from "@/components/books/Pagination";
import * as booksApi from "@/api/books";
import { ApiError } from "@/api/client";
import type { OpenLibraryResult, ShelfStatus } from "@/types";

const SEARCH_DEBOUNCE_MS = 350;
const PAGE_SIZE = 25;
const ALL = "ALL";

const HIDDEN_GENRE_KEYWORDS = [
  // sexual content
  "sex", "erotic", "porn", "nud",
  // religious / anti-religious
  "religio", "christian", "bible", "biblical", "islam", "muslim", "quran", "koran",
  "judaism", "jewish", "buddhis", "hindu", "atheis", "theolog", "spiritual",
  "prayer", "church", "catholic", "protestant", "sikh", "clergy", "sermon", "scripture", "erotic", "succubus"
];

// One-off niche/annoying tags that don't fit a keyword pattern — add more as you spot them
const HIDDEN_GENRES_EXACT = new Set<string>([
  "series:Harry_Potter",
  "Etiquette for men",
  "Rich people",
  "LGBTQ novels",
]);

function isHiddenGenre(genre: string): boolean {
  if (HIDDEN_GENRES_EXACT.has(genre)) return true;
  const lower = genre.toLowerCase();
  if (HIDDEN_GENRE_KEYWORDS.some((kw) => lower.includes(kw))) return true;
  // Overly-specific catalog headings tend to be long or compound (e.g. "BUSINESS & ECONOMICS /
  // Organizational Behavior") — this catches most "weird niche" noise without listing it by name
  if (genre.length > 30 || genre.includes("/") || genre.includes(":")) return true;
  return false;
}

export function BrowsePage() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [trending, setTrending] = useState<OpenLibraryResult[]>([]);
  const [isTrendingLoading, setIsTrendingLoading] = useState(true);
  const [results, setResults] = useState<OpenLibraryResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [addedKeys, setAddedKeys] = useState<Set<string>>(new Set());
  const [customOpen, setCustomOpen] = useState(false);
  const [yearFilter, setYearFilter] = useState(ALL);
  const [genreFilter, setGenreFilter] = useState(ALL);
  const [page, setPage] = useState(1);
  const requestIdRef = useRef(0);

  useEffect(() => {
    booksApi
      .getTrendingBooks()
      .then(setTrending)
      .catch(() => {
        // Popular-books is a nice-to-have on top of search — fail quietly if it's unavailable.
      })
      .finally(() => setIsTrendingLoading(false));
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setIsSearching(false);
      return;
    }

    const requestId = ++requestIdRef.current;
    setIsSearching(true);
    const timer = setTimeout(() => {
      booksApi
        .searchBooks(trimmed)
        .then((data) => {
          if (requestIdRef.current === requestId) setResults(data);
        })
        .catch((err) => {
          if (requestIdRef.current === requestId) {
            toast.error(err instanceof ApiError ? err.message : "Search failed");
          }
        })
        .finally(() => {
          if (requestIdRef.current === requestId) setIsSearching(false);
        });
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [query]);

  const showingTrending = query.trim().length === 0;
  const allResults = showingTrending ? trending : results;

  const availableYears = useMemo(() => {
    const years = new Set<number>();
    for (const r of allResults) if (r.publishYear) years.add(r.publishYear);
    return [...years].sort((a, b) => b - a);
  }, [allResults]);

  const availableGenres = useMemo(() => {
    const genres = new Set<string>();
    for (const r of allResults) if (r.genre && !isHiddenGenre(r.genre)) genres.add(r.genre);
    return [...genres].sort();
  }, [allResults]);

  const filtered = useMemo(
    () =>
      allResults.filter((r) => {
        if (yearFilter !== ALL && String(r.publishYear) !== yearFilter) return false;
        if (genreFilter !== ALL && r.genre !== genreFilter) return false;
        return true;
      }),
    [allResults, yearFilter, genreFilter],
  );

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function handleQueryChange(value: string) {
    setQuery(value);
    setPage(1);
  }

  function handleYearFilterChange(value: string) {
    setYearFilter(value);
    setPage(1);
  }

  function handleGenreFilterChange(value: string) {
    setGenreFilter(value);
    setPage(1);
  }

  function handlePageChange(next: number) {
    setPage(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleAdd(result: OpenLibraryResult, shelfStatus: ShelfStatus) {
    try {
      await booksApi.addBook({
        olKey: result.olKey,
        title: result.title,
        author: result.author,
        coverUrl: result.coverUrl,
        publishYear: result.publishYear,
        genre: result.genre,
        shelfStatus,
      });
      setAddedKeys((prev) => new Set(prev).add(result.olKey));
      toast.success(`Added "${result.title}" to your library`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setAddedKeys((prev) => new Set(prev).add(result.olKey));
        toast.info("Already in your library");
      } else {
        toast.error(err instanceof ApiError ? err.message : "Couldn't add that book");
      }
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-2xl font-semibold text-foreground">Browse</h1>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[200px] max-w-md flex-1">
          {isSearching ? (
            <Loader2 className="absolute top-1/2 left-3 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
          ) : (
            <SearchIcon className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          )}
          <Input
            placeholder="Search by title or author…"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            className="pl-9"
          />
        </div>

        <Select value={yearFilter} onValueChange={handleYearFilterChange}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="All years" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All years</SelectItem>
            {availableYears.map((year) => (
              <SelectItem key={year} value={String(year)}>
                {year}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={genreFilter} onValueChange={handleGenreFilterChange}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="All genres" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All genres</SelectItem>
            {availableGenres.map((genre) => (
              <SelectItem key={genre} value={genre}>
                {genre}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Dialog open={customOpen} onOpenChange={setCustomOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="ml-auto">
              <PlusCircle />
              Can't find it? Add your own
            </Button>
          </DialogTrigger>
          <DialogContent>
            <CustomBookForm
              onCreated={() => {
                setCustomOpen(false);
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      {showingTrending && isTrendingLoading && (
        <p className="text-sm text-muted-foreground">Loading…</p>
      )}

      {showingTrending && !isTrendingLoading && trending.length > 0 && (
        <div className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
          <Sparkles className="size-4" />
          Popular right now
        </div>
      )}

      {!showingTrending && !isSearching && results.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No results for "{query}" — try different words, or add it yourself using the button above.
        </p>
      )}

      {allResults.length > 0 && filtered.length === 0 && (
        <p className="text-sm text-muted-foreground">No books match these filters.</p>
      )}

      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {pageItems.map((result, i) => (
          <SearchResultCard
            key={result.olKey}
            result={result}
            index={i}
            added={addedKeys.has(result.olKey)}
            onAdd={(shelfStatus) => handleAdd(result, shelfStatus)}
          />
        ))}
      </div>

      {pageCount > 1 && <Pagination page={page} pageCount={pageCount} onChange={handlePageChange} />}
    </div>
  );
}
