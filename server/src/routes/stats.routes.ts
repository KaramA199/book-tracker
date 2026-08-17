import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { getStats } from "../controllers/stats.controller";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

router.use(requireAuth);
router.get("/", asyncHandler(getStats));

export default router;
