import ProjectService from "../services/projectService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";

class ProjectController {
  getProjects = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } = await ProjectService.getProjects(
      req.query,
      req.user,
    );
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getProjectById = asyncHandler(async (req, res) => {
    const result = await ProjectService.getProjectById(req.params.id, req.user);
    res.status(200).json(new ApiResponse(200, result));
  });

  createProject = asyncHandler(async (req, res) => {
    const result = await ProjectService.createProject(req.body, req.user);
    res.status(201).json(new ApiResponse(201, result));
  });

  updateProject = asyncHandler(async (req, res) => {
    const result = await ProjectService.updateProject(
      req.params.id,
      req.body,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  deleteProject = asyncHandler(async (req, res) => {
    await ProjectService.deleteProject(req.params.id, req.user);
    res.sendStatus(204);
  });
}

export default new ProjectController();
