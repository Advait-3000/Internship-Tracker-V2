import { Router } from "express";
import WeeklyReportController from "../controllers/weeklyReportController.js";

const router = Router();

router.get("/", WeeklyReportController.getWeeklyReports);
router.get("/:id", WeeklyReportController.getWeeklyReportById);
router.post("/", WeeklyReportController.createWeeklyReport);
router.put("/:id", WeeklyReportController.updateWeeklyReport);
router.patch("/:id", WeeklyReportController.updateWeeklyReport);
router.delete("/:id", WeeklyReportController.deleteWeeklyReport);
router.post("/generate", WeeklyReportController.generateSummary);

export default router;
