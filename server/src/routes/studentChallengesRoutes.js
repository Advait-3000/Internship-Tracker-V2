import { Router } from "express";
import StudentChallengeController from "../controllers/studentChallengeController.js";

const router = Router();

router.get("/", StudentChallengeController.getStudentChallenges);
router.get("/:id", StudentChallengeController.getStudentChallengeById);
router.post("/", StudentChallengeController.createStudentChallenge);
router.put("/:id", StudentChallengeController.updateStudentChallenge);
router.patch("/:id", StudentChallengeController.updateStudentChallenge);
router.delete("/:id", StudentChallengeController.deleteStudentChallenge);

export default router;
