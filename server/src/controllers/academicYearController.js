import AcademicYearService from "../services/academicYearService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";

class AcademicYearController {
  getAcademicYears = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } =
      await AcademicYearService.getAcademicYears(req.query, req.user);
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getAcademicYearById = asyncHandler(async (req, res) => {
    const result = await AcademicYearService.getAcademicYearById(
      req.params.id,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  createAcademicYear = asyncHandler(async (req, res) => {
    const result = await AcademicYearService.createAcademicYear(
      req.body,
      req.user,
    );
    res.status(201).json(new ApiResponse(201, result));
  });

  updateAcademicYear = asyncHandler(async (req, res) => {
    const result = await AcademicYearService.updateAcademicYear(
      req.params.id,
      req.body,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  deleteAcademicYear = asyncHandler(async (req, res) => {
    await AcademicYearService.deleteAcademicYear(req.params.id, req.user);
    res.sendStatus(204);
  });
}

export default new AcademicYearController();
