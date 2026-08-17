import type { Request, Response } from "express";
import { ShelfStatus } from "@prisma/client";
import { prisma } from "../config/prisma";

export async function getStats(req: Request, res: Response): Promise<void> {
  const userId = req.userId!;

  const [totalRead, finishedDates, genreRows, ratingAgg] = await Promise.all([
    prisma.userBook.count({ where: { userId, shelfStatus: ShelfStatus.FINISHED } }),
    prisma.userBook.findMany({
      where: { userId, shelfStatus: ShelfStatus.FINISHED, dateFinished: { not: null } },
      select: { dateFinished: true },
    }),
    prisma.userBook.findMany({
      where: { userId },
      select: { book: { select: { genre: true } } },
    }),
    prisma.userBook.aggregate({
      where: { userId, rating: { not: null } },
      _avg: { rating: true },
    }),
  ]);

  const perYear = new Map<number, number>();
  const perMonth = new Map<string, number>();
  for (const { dateFinished } of finishedDates) {
    if (!dateFinished) continue;
    const year = dateFinished.getUTCFullYear();
    const month = `${year}-${String(dateFinished.getUTCMonth() + 1).padStart(2, "0")}`;
    perYear.set(year, (perYear.get(year) ?? 0) + 1);
    perMonth.set(month, (perMonth.get(month) ?? 0) + 1);
  }

  const genreCounts = new Map<string, number>();
  for (const { book } of genreRows) {
    const genre = book.genre ?? "Unknown";
    genreCounts.set(genre, (genreCounts.get(genre) ?? 0) + 1);
  }

  res.json({
    totalRead,
    readPerYear: [...perYear.entries()]
      .sort(([a], [b]) => a - b)
      .map(([year, count]) => ({ year, count })),
    readPerMonth: [...perMonth.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([yearMonth, count]) => ({ yearMonth, count })),
    genreBreakdown: [...genreCounts.entries()]
      .sort(([, a], [, b]) => b - a)
      .map(([genre, count]) => ({ genre, count })),
    averageRating: ratingAgg._avg.rating,
  });
}
