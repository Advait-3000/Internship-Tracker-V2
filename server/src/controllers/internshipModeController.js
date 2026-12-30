import InternshipModeService from "../services/internshipModeService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";

class InternshipModeController {
  getInternshipModes = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } =
      await InternshipModeService.getInternshipModes(req.query, req.user);
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getInternshipModeById = asyncHandler(async (req, res) => {
    const result = await InternshipModeService.getInternshipModeById(
      req.params.id,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  createInternshipMode = asyncHandler(async (req, res) => {
    const result = await InternshipModeService.createInternshipMode(
      req.body,
      req.user,
    );
    res.status(201).json(new ApiResponse(201, result));
  });

  updateInternshipMode = asyncHandler(async (req, res) => {
    const result = await InternshipModeService.updateInternshipMode(
      req.params.id,
      req.body,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  deleteInternshipMode = asyncHandler(async (req, res) => {
    await InternshipModeService.deleteInternshipMode(req.params.id, req.user);
    res.sendStatus(204);
  });
}

export default new InternshipModeController();
