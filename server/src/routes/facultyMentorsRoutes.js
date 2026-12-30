import { Router } from "express";
import FacultyMentorController from "../controllers/facultyMentorController.js";

const router = Router();

router.get("/", FacultyMentorController.getFacultyMentors);
router.get("/:id", FacultyMentorController.getFacultyMentorById);
router.post("/", FacultyMentorController.createFacultyMentor);
router.put("/:id", FacultyMentorController.updateFacultyMentor);
router.patch("/:id", FacultyMentorController.updateFacultyMentor);
router.delete("/:id", FacultyMentorController.deleteFacultyMentor);

export default router;
