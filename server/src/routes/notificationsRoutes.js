import { Router } from "express";
import NotificationController from "../controllers/notificationController.js";

const router = Router();

router.get("/", NotificationController.getNotifications);
router.get("/:id", NotificationController.getNotificationById);
router.post("/", NotificationController.createNotification);
router.patch("/:id/read", NotificationController.markAsRead);

export default router;
