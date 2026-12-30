import ProjectStatusService from "../services/projectStatusService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";

class ProjectStatusController {
  getProjectStatuses = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } =
      await ProjectStatusService.getProjectStatuses(req.query, req.user);
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getProjectStatusById = asyncHandler(async (req, res) => {
    const result = await ProjectStatusService.getProjectStatusById(
      req.params.id,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  createProjectStatus = asyncHandler(async (req, res) => {
    const result = await ProjectStatusService.createProjectStatus(
      req.body,
      req.user,
    );
    res.status(201).json(new ApiResponse(201, result));
  });

  updateProjectStatus = asyncHandler(async (req, res) => {
    const result = await ProjectStatusService.updateProjectStatus(
      req.params.id,
      req.body,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  deleteProjectStatus = asyncHandler(async (req, res) => {
    await ProjectStatusService.deleteProjectStatus(req.params.id, req.user);
    res.sendStatus(204);
  });
}

export default new ProjectStatusController();
