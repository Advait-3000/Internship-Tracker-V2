import ApplicationService from "../services/applicationService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";

class ApplicationController {
  getApplications = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } =
      await ApplicationService.getApplications(req.query, req.user);
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getApplicationById = asyncHandler(async (req, res) => {
    const result = await ApplicationService.getApplicationById(
      req.params.id,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  createApplication = asyncHandler(async (req, res) => {
    const result = await ApplicationService.createApplication(
      req.body,
      req.user,
    );
    res.status(201).json(new ApiResponse(201, result));
  });

  updateApplicationStatus = asyncHandler(async (req, res) => {
    const result = await ApplicationService.updateApplicationStatus(
      req.params.id,
      req.body,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });
}

export default new ApplicationController();
