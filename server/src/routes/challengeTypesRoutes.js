import { Router } from "express";
import ChallengeTypeController from "../controllers/challengeTypeController.js";

const router = Router();

router.get("/", ChallengeTypeController.getChallengeTypes);
router.get("/:id", ChallengeTypeController.getChallengeTypeById);
router.post("/", ChallengeTypeController.createChallengeType);
router.put("/:id", ChallengeTypeController.updateChallengeType);
router.patch("/:id", ChallengeTypeController.updateChallengeType);
router.delete("/:id", ChallengeTypeController.deleteChallengeType);

export default router;
