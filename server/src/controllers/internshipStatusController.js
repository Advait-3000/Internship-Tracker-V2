import InternshipStatusService from "../services/internshipStatusService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";

class InternshipStatusController {
  getInternshipStatuses = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } =
      await InternshipStatusService.getInternshipStatuses(req.query, req.user);
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getInternshipStatusById = asyncHandler(async (req, res) => {
    const result = await InternshipStatusService.getInternshipStatusById(
      req.params.id,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  createInternshipStatus = asyncHandler(async (req, res) => {
    const result = await InternshipStatusService.createInternshipStatus(
      req.body,
      req.user,
    );
    res.status(201).json(new ApiResponse(201, result));
  });

  updateInternshipStatus = asyncHandler(async (req, res) => {
    const result = await InternshipStatusService.updateInternshipStatus(
      req.params.id,
      req.body,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  deleteInternshipStatus = asyncHandler(async (req, res) => {
    await InternshipStatusService.deleteInternshipStatus(
      req.params.id,
      req.user,
    );
    res.sendStatus(204);
  });
}

export default new InternshipStatusController();
