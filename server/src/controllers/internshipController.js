import InternshipService from "../services/internshipService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";

class InternshipController {
  getInternships = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } =
      await InternshipService.getInternships(req.query, req.user);
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getInternshipById = asyncHandler(async (req, res) => {
    const result = await InternshipService.getInternshipById(
      req.params.id,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  createInternship = asyncHandler(async (req, res) => {
    const result = await InternshipService.createInternship(req.body, req.user);
    res.status(201).json(new ApiResponse(201, result));
  });

  updateInternship = asyncHandler(async (req, res) => {
    const result = await InternshipService.updateInternship(
      req.params.id,
      req.body,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  deleteInternship = asyncHandler(async (req, res) => {
    await InternshipService.deleteInternship(req.params.id, req.user);
    res.sendStatus(204);
  });
}

export default new InternshipController();
