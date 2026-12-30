import { Router } from "express";
import DailyWorkLogController from "../controllers/dailyWorkLogController.js";

const router = Router();

router.get("/", DailyWorkLogController.getDailyWorkLogs);
router.get("/:id", DailyWorkLogController.getDailyWorkLogById);
router.post("/", DailyWorkLogController.createDailyWorkLog);
router.put("/:id", DailyWorkLogController.updateDailyWorkLog);
router.patch("/:id", DailyWorkLogController.updateDailyWorkLog);
router.delete("/:id", DailyWorkLogController.deleteDailyWorkLog);

export default router;
