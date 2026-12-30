import StudentStatusService from "../services/studentStatusService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";

class StudentStatusController {
  getStudentStatuses = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } =
      await StudentStatusService.getStudentStatuses(req.query, req.user);
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getStudentStatusById = asyncHandler(async (req, res) => {
    const result = await StudentStatusService.getStudentStatusById(
      req.params.id,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  createStudentStatus = asyncHandler(async (req, res) => {
    const result = await StudentStatusService.createStudentStatus(
      req.body,
      req.user,
    );
    res.status(201).json(new ApiResponse(201, result));
  });

  updateStudentStatus = asyncHandler(async (req, res) => {
    const result = await StudentStatusService.updateStudentStatus(
      req.params.id,
      req.body,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  deleteStudentStatus = asyncHandler(async (req, res) => {
    await StudentStatusService.deleteStudentStatus(req.params.id, req.user);
    res.sendStatus(204);
  });
}

export default new StudentStatusController();
