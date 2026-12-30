import { Router } from "express";
import MentorReviewController from "../controllers/mentorReviewController.js";

const router = Router();

router.get("/", MentorReviewController.getMentorReviews);
router.get("/:id", MentorReviewController.getMentorReviewById);
router.post("/", MentorReviewController.createMentorReview);
router.put("/:id", MentorReviewController.updateMentorReview);
router.patch("/:id", MentorReviewController.updateMentorReview);
router.delete("/:id", MentorReviewController.deleteMentorReview);

export default router;
