import { Router } from "express";
import ApplicationController from "../controllers/applicationController.js";

const router = Router();

router.get("/", ApplicationController.getApplications);
router.get("/:id", ApplicationController.getApplicationById);
router.post("/", ApplicationController.createApplication);
router.patch("/:id/status", ApplicationController.updateApplicationStatus);

export default router;
