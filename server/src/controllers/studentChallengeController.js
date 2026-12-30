import StudentChallengeService from "../services/studentChallengeService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";

class StudentChallengeController {
  getStudentChallenges = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } =
      await StudentChallengeService.getStudentChallenges(req.query, req.user);
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getStudentChallengeById = asyncHandler(async (req, res) => {
    const result = await StudentChallengeService.getStudentChallengeById(
      req.params.id,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  createStudentChallenge = asyncHandler(async (req, res) => {
    const result = await StudentChallengeService.createStudentChallenge(
      req.body,
      req.user,
    );
    res.status(201).json(new ApiResponse(201, result));
  });

  updateStudentChallenge = asyncHandler(async (req, res) => {
    const result = await StudentChallengeService.updateStudentChallenge(
      req.params.id,
      req.body,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  deleteStudentChallenge = asyncHandler(async (req, res) => {
    await StudentChallengeService.deleteStudentChallenge(
      req.params.id,
      req.user,
    );
    res.sendStatus(204);
  });
}

export default new StudentChallengeController();
