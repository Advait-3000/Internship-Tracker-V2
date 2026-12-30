import { Router } from "express";
import ProjectStatusController from "../controllers/projectStatusController.js";

const router = Router();

router.get("/", ProjectStatusController.getProjectStatuses);
router.get("/:id", ProjectStatusController.getProjectStatusById);
router.post("/", ProjectStatusController.createProjectStatus);
router.put("/:id", ProjectStatusController.updateProjectStatus);
router.patch("/:id", ProjectStatusController.updateProjectStatus);
router.delete("/:id", ProjectStatusController.deleteProjectStatus);

export default router;
