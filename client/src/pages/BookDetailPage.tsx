import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Trash2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CoverGallery } from "@/components/books/CoverGallery";
import { RatingStars } from "@/components/books/RatingStars";
import { STATUS_DOT_CLASSES } from "@/components/books/ShelfBadge";
import * as booksApi from "@/api/books";
import { ApiError } from "@/api/client";
import { SHELF_LABELS, SHELF_STATUSES } from "@/lib/shelf";
import { cn } from "@/lib/utils";
import type { BookEntry, ShelfStatus } from "@/types";

export function BookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [entry, setEntry] = useState<BookEntry | null>(null);
  const [notes, setNotes] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [deleteOpen, setDeleteOpen] = useState(false);

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    booksApi
      .getEntry(Number(id))
      .then((data) => {
        setEntry(data);
        setNotes(data.notes ?? "");
      })
      .catch((err) => {
        toast.error(err instanceof ApiError ? err.message : "Couldn't load that book");
        navigate("/library");
      })
      .finally(() => setIsLoading(false));
  }, [id, navigate]);

  async function save(patch: booksApi.UpdateEntryInput) {
    if (!entry) return;
    try {
      const updated = await booksApi.updateEntry(entry.id, patch);
      setEntry(updated);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Couldn't save that change");
    }
  }

  async function handleDelete() {
    if (!entry) return;
    try {
      await booksApi.deleteEntry(entry.id);
      toast.success("Removed from your library");
      navigate("/library");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Couldn't delete that book");
      setDeleteOpen(false);
    }
  }

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }

  if (!entry) return null;

  return (
    <div className="flex flex-col gap-8">
      <Button
        variant="ghost"
        size="sm"
        className="w-fit"
        onClick={() => navigate("/library")}
      >
        <ArrowLeft />
        Back to library
      </Button>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-[240px_1fr]">
        <CoverGallery covers={entry.book.covers} title={entry.book.title} />

        <div className="flex flex-col gap-6">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">{entry.book.title}</h1>
            {entry.book.author && <p className="text-muted-foreground">{entry.book.author}</p>}
            <p className="text-sm text-muted-foreground">
              {[entry.book.publishYear, entry.book.genre].filter(Boolean).join(" · ")}
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <Label>Shelf status</Label>
            <Select
              value={entry.shelfStatus}
              onValueChange={(value) => save({ shelfStatus: value as ShelfStatus })}
            >
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SHELF_STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    <span className={cn("size-2 rounded-full", STATUS_DOT_CLASSES[status])} />
                    {SHELF_LABELS[status]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-2.5">
            <Label>Rating</Label>
            <RatingStars value={entry.rating} onChange={(rating) => save({ rating })} />
          </div>

          <div className="flex flex-col gap-2.5">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              onBlur={() => {
                if (notes !== (entry.notes ?? "")) save({ notes: notes || null });
              }}
              rows={4}
            />
          </div>

          <div className="grid grid-cols-2 gap-5">
            <div className="flex flex-col gap-2.5">
              <Label>Date added</Label>
              <p className="text-sm text-muted-foreground">
                {new Date(entry.dateAdded).toLocaleDateString()}
              </p>
            </div>
            <div className="flex flex-col gap-2.5">
              <Label htmlFor="dateFinished">Date finished</Label>
              <Input
                id="dateFinished"
                type="date"
                value={entry.dateFinished ? entry.dateFinished.slice(0, 10) : ""}
                onChange={(e) => save({ dateFinished: e.target.value || null })}
              />
            </div>
          </div>

          <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
            <DialogTrigger asChild>
              <Button variant="destructive" className="w-fit">
                <Trash2 />
                Remove from library
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Remove this book?</DialogTitle>
                <DialogDescription>
                  "{entry.book.title}" will be removed from your library. This can't be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button variant="destructive" onClick={handleDelete}>
                  Remove
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
}
