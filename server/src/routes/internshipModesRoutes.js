import { Router } from "express";
import InternshipModeController from "../controllers/internshipModeController.js";

const router = Router();

router.get("/", InternshipModeController.getInternshipModes);
router.get("/:id", InternshipModeController.getInternshipModeById);
router.post("/", InternshipModeController.createInternshipMode);
router.put("/:id", InternshipModeController.updateInternshipMode);
router.patch("/:id", InternshipModeController.updateInternshipMode);
router.delete("/:id", InternshipModeController.deleteInternshipMode);

export default router;
