import SemesterService from "../services/semesterService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";

class SemesterController {
  getSemesters = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } =
      await SemesterService.getSemesters(req.query, req.user);
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getSemesterById = asyncHandler(async (req, res) => {
    const result = await SemesterService.getSemesterById(
      req.params.id,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  createSemester = asyncHandler(async (req, res) => {
    const result = await SemesterService.createSemester(req.body, req.user);
    res.status(201).json(new ApiResponse(201, result));
  });

  updateSemester = asyncHandler(async (req, res) => {
    const result = await SemesterService.updateSemester(
      req.params.id,
      req.body,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  deleteSemester = asyncHandler(async (req, res) => {
    await SemesterService.deleteSemester(req.params.id, req.user);
    res.sendStatus(204);
  });
}

export default new SemesterController();
