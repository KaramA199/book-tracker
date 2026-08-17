import type { Request, Response } from "express";
import { BookSource, ShelfStatus, Prisma } from "@prisma/client";
import { prisma } from "../config/prisma";
import { AppError } from "../middleware/error.middleware";
import { publicUploadUrl } from "../middleware/upload.middleware";
import {
  searchBooks as searchOpenLibrary,
  getTrendingBooks,
} from "../services/openLibrary.service";

const SHELF_STATUSES = Object.values(ShelfStatus);

function isShelfStatus(value: unknown): value is ShelfStatus {
  return typeof value === "string" && (SHELF_STATUSES as string[]).includes(value);
}

function parseEntryId(raw: string): number {
  const id = Number(raw);
  if (!Number.isInteger(id)) {
    throw new AppError(400, "Invalid id");
  }
  return id;
}

type UserBookWithBook = Prisma.UserBookGetPayload<{
  include: { book: { include: { covers: true } } };
}>;

function serializeEntry(entry: UserBookWithBook) {
  return {
    id: entry.id,
    shelfStatus: entry.shelfStatus,
    rating: entry.rating,
    notes: entry.notes,
    dateAdded: entry.dateAdded,
    dateFinished: entry.dateFinished,
    book: {
      id: entry.book.id,
      source: entry.book.source,
      title: entry.book.title,
      author: entry.book.author,
      publishYear: entry.book.publishYear,
      genre: entry.book.genre,
      covers: entry.book.covers
        .slice()
        .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.sortOrder - b.sortOrder)
        .map((c) => ({ id: c.id, url: c.url, isPrimary: c.isPrimary })),
    },
  };
}

export async function search(req: Request, res: Response): Promise<void> {
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  if (!q) {
    throw new AppError(400, "Query parameter 'q' is required");
  }
  const results = await searchOpenLibrary(q);
  res.json(results);
}

export async function trending(_req: Request, res: Response): Promise<void> {
  const results = await getTrendingBooks();
  res.json(results);
}

export async function listLibrary(req: Request, res: Response): Promise<void> {
  const shelf = req.query.shelf;
  if (shelf !== undefined && !isShelfStatus(shelf)) {
    throw new AppError(400, `shelf must be one of ${SHELF_STATUSES.join(", ")}`);
  }

  const entries = await prisma.userBook.findMany({
    where: { userId: req.userId, ...(shelf ? { shelfStatus: shelf as ShelfStatus } : {}) },
    include: { book: { include: { covers: true } } },
    orderBy: { dateAdded: "desc" },
  });

  res.json(entries.map(serializeEntry));
}

export async function addBook(req: Request, res: Response): Promise<void> {
  const { olKey, title, author, coverUrl, publishYear, genre, shelfStatus } = req.body as {
    olKey?: string;
    title?: string;
    author?: string | null;
    coverUrl?: string | null;
    publishYear?: number | null;
    genre?: string | null;
    shelfStatus?: string;
  };

  if (!olKey || !title) {
    throw new AppError(400, "olKey and title are required");
  }
  if (shelfStatus !== undefined && !isShelfStatus(shelfStatus)) {
    throw new AppError(400, `shelfStatus must be one of ${SHELF_STATUSES.join(", ")}`);
  }

  const book = await prisma.book.upsert({
    where: { olKey },
    update: { title },
    create: {
      source: BookSource.OPEN_LIBRARY,
      olKey,
      title,
      author: author ?? null,
      publishYear: publishYear ?? null,
      genre: genre ?? null,
      ...(coverUrl && { covers: { create: { url: coverUrl, isPrimary: true } } }),
    },
  });

  const existing = await prisma.userBook.findUnique({
    where: { userId_bookId: { userId: req.userId!, bookId: book.id } },
  });
  if (existing) {
    throw new AppError(409, "This book is already in your library");
  }

  const entry = await prisma.userBook.create({
    data: {
      userId: req.userId!,
      bookId: book.id,
      shelfStatus: shelfStatus ? (shelfStatus as ShelfStatus) : ShelfStatus.WANT_TO_READ,
      dateAdded: new Date(),
    },
    include: { book: { include: { covers: true } } },
  });

  res.status(201).json(serializeEntry(entry));
}

export async function addCustomBook(req: Request, res: Response): Promise<void> {
  const { title, author, genre } = req.body as { title?: string; author?: string; genre?: string };

  if (!title || !title.trim()) {
    throw new AppError(400, "title is required");
  }

  const book = await prisma.book.create({
    data: {
      source: BookSource.CUSTOM,
      ownerId: req.userId!,
      title: title.trim(),
      author: author?.trim() || null,
      genre: genre?.trim() || null,
      ...(req.file && {
        covers: { create: { url: publicUploadUrl("book-covers", req.file.filename), isPrimary: true } },
      }),
    },
  });

  const entry = await prisma.userBook.create({
    data: { userId: req.userId!, bookId: book.id, dateAdded: new Date() },
    include: { book: { include: { covers: true } } },
  });

  res.status(201).json(serializeEntry(entry));
}

async function findOwnedEntry(userId: number, entryId: number): Promise<UserBookWithBook> {
  const entry = await prisma.userBook.findFirst({
    where: { id: entryId, userId },
    include: { book: { include: { covers: true } } },
  });
  if (!entry) {
    throw new AppError(404, "Library entry not found");
  }
  return entry;
}

export async function getEntry(req: Request, res: Response): Promise<void> {
  const entry = await findOwnedEntry(req.userId!, parseEntryId(req.params.id));
  res.json(serializeEntry(entry));
}

export async function updateEntry(req: Request, res: Response): Promise<void> {
  const entryId = parseEntryId(req.params.id);
  await findOwnedEntry(req.userId!, entryId); // ensures ownership, 404s otherwise

  const { shelfStatus, rating, notes, dateFinished } = req.body as {
    shelfStatus?: string;
    rating?: number | null;
    notes?: string | null;
    dateFinished?: string | null;
  };

  if (shelfStatus !== undefined && !isShelfStatus(shelfStatus)) {
    throw new AppError(400, `shelfStatus must be one of ${SHELF_STATUSES.join(", ")}`);
  }
  if (rating !== null && rating !== undefined && (rating < 1 || rating > 5)) {
    throw new AppError(400, "rating must be between 1 and 5");
  }

  const updated = await prisma.userBook.update({
    where: { id: entryId },
    data: {
      ...(shelfStatus !== undefined && { shelfStatus: shelfStatus as ShelfStatus }),
      ...(rating !== undefined && { rating }),
      ...(notes !== undefined && { notes }),
      ...(dateFinished !== undefined && {
        dateFinished: dateFinished ? new Date(dateFinished) : null,
      }),
    },
    include: { book: { include: { covers: true } } },
  });

  res.json(serializeEntry(updated));
}

export async function deleteEntry(req: Request, res: Response): Promise<void> {
  const entryId = parseEntryId(req.params.id);
  await findOwnedEntry(req.userId!, entryId);
  await prisma.userBook.delete({ where: { id: entryId } });
  res.status(204).send();
}
