import { Router } from "express";
import FinalFeedbackController from "../controllers/finalFeedbackController.js";

const router = Router();

router.get("/", FinalFeedbackController.getFinalFeedbacks);
router.get("/:id", FinalFeedbackController.getFinalFeedbackById);
router.post("/", FinalFeedbackController.createFinalFeedback);
router.put("/:id", FinalFeedbackController.updateFinalFeedback);
router.patch("/:id", FinalFeedbackController.updateFinalFeedback);
router.delete("/:id", FinalFeedbackController.deleteFinalFeedback);

export default router;
