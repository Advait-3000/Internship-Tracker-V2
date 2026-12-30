import LearningOutcomeService from "../services/learningOutcomeService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";

class LearningOutcomeController {
  getLearningOutcomes = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } =
      await LearningOutcomeService.getLearningOutcomes(req.query, req.user);
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getLearningOutcomeById = asyncHandler(async (req, res) => {
    const result = await LearningOutcomeService.getLearningOutcomeById(
      req.params.id,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  createLearningOutcome = asyncHandler(async (req, res) => {
    const result = await LearningOutcomeService.createLearningOutcome(
      req.body,
      req.user,
    );
    res.status(201).json(new ApiResponse(201, result));
  });

  updateLearningOutcome = asyncHandler(async (req, res) => {
    const result = await LearningOutcomeService.updateLearningOutcome(
      req.params.id,
      req.body,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  deleteLearningOutcome = asyncHandler(async (req, res) => {
    await LearningOutcomeService.deleteLearningOutcome(req.params.id, req.user);
    res.sendStatus(204);
  });
}

export default new LearningOutcomeController();
