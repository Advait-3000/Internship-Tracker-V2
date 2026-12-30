import { Router } from "express";
import AcademicYearController from "../controllers/academicYearController.js";

const router = Router();

router.get("/", AcademicYearController.getAcademicYears);
router.get("/:id", AcademicYearController.getAcademicYearById);
router.post("/", AcademicYearController.createAcademicYear);
router.put("/:id", AcademicYearController.updateAcademicYear);
router.patch("/:id", AcademicYearController.updateAcademicYear);
router.delete("/:id", AcademicYearController.deleteAcademicYear);

export default router;
