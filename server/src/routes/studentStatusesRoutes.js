import { Router } from "express";
import StudentStatusController from "../controllers/studentStatusController.js";

const router = Router();

router.get("/", StudentStatusController.getStudentStatuses);
router.get("/:id", StudentStatusController.getStudentStatusById);
router.post("/", StudentStatusController.createStudentStatus);
router.put("/:id", StudentStatusController.updateStudentStatus);
router.patch("/:id", StudentStatusController.updateStudentStatus);
router.delete("/:id", StudentStatusController.deleteStudentStatus);

export default router;
