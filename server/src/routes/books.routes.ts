import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { createImageUploadMiddleware } from "../middleware/upload.middleware";
import {
  search,
  trending,
  listLibrary,
  addBook,
  addCustomBook,
  getEntry,
  updateEntry,
  deleteEntry,
} from "../controllers/books.controller";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();
const uploadBookCover = createImageUploadMiddleware("book-covers");

// Open Library search/trending don't touch a user's data — no auth required to browse.
// Both must be registered ahead of the later "/:id" route so they aren't shadowed by it.
router.get("/search", asyncHandler(search));
router.get("/trending", asyncHandler(trending));

router.use(requireAuth);

router.get("/", asyncHandler(listLibrary));
router.post("/", asyncHandler(addBook));
router.post("/custom", uploadBookCover.single("thumbnail"), asyncHandler(addCustomBook));
router.get("/:id", asyncHandler(getEntry));
router.patch("/:id", asyncHandler(updateEntry));
router.delete("/:id", asyncHandler(deleteEntry));

export default router;
