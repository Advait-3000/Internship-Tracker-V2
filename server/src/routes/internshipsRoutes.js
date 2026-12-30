import { Router } from "express";
import InternshipController from "../controllers/internshipController.js";

const router = Router();

router.get("/", InternshipController.getInternships);
router.get("/:id", InternshipController.getInternshipById);
router.post("/", InternshipController.createInternship);
router.put("/:id", InternshipController.updateInternship);
router.patch("/:id", InternshipController.updateInternship);
router.delete("/:id", InternshipController.deleteInternship);

export default router;
