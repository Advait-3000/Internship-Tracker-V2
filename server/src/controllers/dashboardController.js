import DashboardService from "../services/dashboardService.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

class DashboardController {
  getStats = asyncHandler(async (req, res) => {
    const stats = await DashboardService.getStats(req.user);
    res.status(200).json(new ApiResponse(200, stats));
  });
}
export default new DashboardController();
