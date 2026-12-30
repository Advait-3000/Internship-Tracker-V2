import { Router } from "express";
import InternshipTypeController from "../controllers/internshipTypeController.js";

const router = Router();

router.get("/", InternshipTypeController.getInternshipTypes);
router.get("/:id", InternshipTypeController.getInternshipTypeById);
router.post("/", InternshipTypeController.createInternshipType);
router.put("/:id", InternshipTypeController.updateInternshipType);
router.patch("/:id", InternshipTypeController.updateInternshipType);
router.delete("/:id", InternshipTypeController.deleteInternshipType);

export default router;
