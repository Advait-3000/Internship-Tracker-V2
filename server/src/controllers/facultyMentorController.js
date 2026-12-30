import FacultyMentorService from "../services/facultyMentorService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";

class FacultyMentorController {
  getFacultyMentors = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } =
      await FacultyMentorService.getFacultyMentors(req.query, req.user);
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getFacultyMentorById = asyncHandler(async (req, res) => {
    const result = await FacultyMentorService.getFacultyMentorById(
      req.params.id,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  createFacultyMentor = asyncHandler(async (req, res) => {
    const result = await FacultyMentorService.createFacultyMentor(
      req.body,
      req.user,
    );
    res.status(201).json(new ApiResponse(201, result));
  });

  updateFacultyMentor = asyncHandler(async (req, res) => {
    const result = await FacultyMentorService.updateFacultyMentor(
      req.params.id,
      req.body,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  deleteFacultyMentor = asyncHandler(async (req, res) => {
    await FacultyMentorService.deleteFacultyMentor(req.params.id, req.user);
    res.sendStatus(204);
  });
}

export default new FacultyMentorController();
