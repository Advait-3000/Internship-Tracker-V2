import InternshipTypeService from "../services/internshipTypeService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";

class InternshipTypeController {
  getInternshipTypes = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } =
      await InternshipTypeService.getInternshipTypes(req.query, req.user);
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getInternshipTypeById = asyncHandler(async (req, res) => {
    const result = await InternshipTypeService.getInternshipTypeById(
      req.params.id,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  createInternshipType = asyncHandler(async (req, res) => {
    const result = await InternshipTypeService.createInternshipType(
      req.body,
      req.user,
    );
    res.status(201).json(new ApiResponse(201, result));
  });

  updateInternshipType = asyncHandler(async (req, res) => {
    const result = await InternshipTypeService.updateInternshipType(
      req.params.id,
      req.body,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  deleteInternshipType = asyncHandler(async (req, res) => {
    await InternshipTypeService.deleteInternshipType(req.params.id, req.user);
    res.sendStatus(204);
  });
}

export default new InternshipTypeController();
