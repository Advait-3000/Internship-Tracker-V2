import { Router } from "express";
import SemesterController from "../controllers/semesterController.js";

const router = Router();

router.get("/", SemesterController.getSemesters);
router.get("/:id", SemesterController.getSemesterById);
router.post("/", SemesterController.createSemester);
router.put("/:id", SemesterController.updateSemester);
router.patch("/:id", SemesterController.updateSemester);
router.delete("/:id", SemesterController.deleteSemester);

export default router;
