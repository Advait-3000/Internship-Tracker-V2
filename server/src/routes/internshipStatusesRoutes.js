import { Router } from "express";
import InternshipStatusController from "../controllers/internshipStatusController.js";

const router = Router();

router.get("/", InternshipStatusController.getInternshipStatuses);
router.get("/:id", InternshipStatusController.getInternshipStatusById);
router.post("/", InternshipStatusController.createInternshipStatus);
router.put("/:id", InternshipStatusController.updateInternshipStatus);
router.patch("/:id", InternshipStatusController.updateInternshipStatus);
router.delete("/:id", InternshipStatusController.deleteInternshipStatus);

export default router;
