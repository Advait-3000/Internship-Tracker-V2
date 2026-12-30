import DailyWorkLogService from "../services/dailyWorkLogService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";

class DailyWorkLogController {
  getDailyWorkLogs = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } =
      await DailyWorkLogService.getDailyWorkLogs(req.query, req.user);
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getDailyWorkLogById = asyncHandler(async (req, res) => {
    const result = await DailyWorkLogService.getDailyWorkLogById(
      req.params.id,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  createDailyWorkLog = asyncHandler(async (req, res) => {
    const result = await DailyWorkLogService.createDailyWorkLog(
      req.body,
      req.user,
    );
    res.status(201).json(new ApiResponse(201, result));
  });

  updateDailyWorkLog = asyncHandler(async (req, res) => {
    const result = await DailyWorkLogService.updateDailyWorkLog(
      req.params.id,
      req.body,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  deleteDailyWorkLog = asyncHandler(async (req, res) => {
    await DailyWorkLogService.deleteDailyWorkLog(req.params.id, req.user);
    res.sendStatus(204);
  });
}

export default new DailyWorkLogController();
