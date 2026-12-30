import WeeklyReportService from "../services/weeklyReportService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";

class WeeklyReportController {
  getWeeklyReports = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } =
      await WeeklyReportService.getWeeklyReports(req.query, req.user);
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getWeeklyReportById = asyncHandler(async (req, res) => {
    const result = await WeeklyReportService.getWeeklyReportById(
      req.params.id,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  createWeeklyReport = asyncHandler(async (req, res) => {
    const result = await WeeklyReportService.createWeeklyReport(
      req.body,
      req.user,
    );
    res.status(201).json(new ApiResponse(201, result));
  });

  updateWeeklyReport = asyncHandler(async (req, res) => {
    const result = await WeeklyReportService.updateWeeklyReport(
      req.params.id,
      req.body,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  deleteWeeklyReport = asyncHandler(async (req, res) => {
    await WeeklyReportService.deleteWeeklyReport(req.params.id, req.user);
    res.sendStatus(204);
  });

  generateSummary = asyncHandler(async (req, res) => {
    const result = await WeeklyReportService.generateSummary(
      req.body,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });
}

export default new WeeklyReportController();
