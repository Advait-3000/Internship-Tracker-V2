import NotificationService from "../services/notificationService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";

class NotificationController {
  getNotifications = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } =
      await NotificationService.getNotifications(req.query, req.user);
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getNotificationById = asyncHandler(async (req, res) => {
    const result = await NotificationService.getNotificationById(
      req.params.id,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  createNotification = asyncHandler(async (req, res) => {
    const result = await NotificationService.createNotification(
      req.body,
      req.user,
    );
    res.status(201).json(new ApiResponse(201, result));
  });

  markAsRead = asyncHandler(async (req, res) => {
    const result = await NotificationService.markAsRead(
      req.params.id,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });
}

export default new NotificationController();
