import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import * as booksApi from "@/api/books";
import { ApiError } from "@/api/client";
import type { BookEntry } from "@/types";

export function CustomBookForm({ onCreated }: { onCreated: (entry: BookEntry) => void }) {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [genre, setGenre] = useState("");
  const [thumbnail, setThumbnail] = useState<File | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setIsSubmitting(true);
    setError(null);
    try {
      const entry = await booksApi.addCustomBook({
        title: title.trim(),
        author: author.trim() || undefined,
        genre: genre.trim() || undefined,
        thumbnail,
      });
      toast.success("Added to your library");
      onCreated(entry);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <DialogHeader>
        <DialogTitle>Add your own book</DialogTitle>
        <DialogDescription>
          Only you can see this — it won't appear in anyone else's search or library.
        </DialogDescription>
      </DialogHeader>
      <div className="flex flex-col gap-4 py-4">
        <div className="flex flex-col gap-3.5">
          <Label htmlFor="custom-title">Title</Label>
          <Input id="custom-title" required value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="flex flex-col gap-3.5">
          <Label htmlFor="custom-author">Author</Label>
          <Input id="custom-author" value={author} onChange={(e) => setAuthor(e.target.value)} />
        </div>
        <div className="flex flex-col gap-3.5">
          <Label htmlFor="custom-genre">Genre</Label>
          <Input id="custom-genre" value={genre} onChange={(e) => setGenre(e.target.value)} />
        </div>
        <div className="flex flex-col gap-3.5">
          <Label htmlFor="custom-thumbnail">Cover image</Label>
          <Input
            id="custom-thumbnail"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setThumbnail(e.target.files?.[0])}
          />
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="outline">
            Cancel
          </Button>
        </DialogClose>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Adding…" : "Add to library"}
        </Button>
      </DialogFooter>
    </form>
  );
}
