import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { createImageUploadMiddleware } from "../middleware/upload.middleware";
import { getMe, updateMe, uploadAvatar } from "../controllers/users.controller";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();
const uploadAvatarImage = createImageUploadMiddleware("avatars");

router.use(requireAuth);

router.get("/me", asyncHandler(getMe));
router.patch("/me", asyncHandler(updateMe));
router.post("/me/avatar", uploadAvatarImage.single("avatar"), asyncHandler(uploadAvatar));

export default router;
