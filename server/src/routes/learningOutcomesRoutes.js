import { Router } from "express";
import LearningOutcomeController from "../controllers/learningOutcomeController.js";

const router = Router();

router.get("/", LearningOutcomeController.getLearningOutcomes);
router.get("/:id", LearningOutcomeController.getLearningOutcomeById);
router.post("/", LearningOutcomeController.createLearningOutcome);
router.put("/:id", LearningOutcomeController.updateLearningOutcome);
router.patch("/:id", LearningOutcomeController.updateLearningOutcome);
router.delete("/:id", LearningOutcomeController.deleteLearningOutcome);

export default router;
