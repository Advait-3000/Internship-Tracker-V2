import FinalFeedbackService from "../services/finalFeedbackService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";

class FinalFeedbackController {
  getFinalFeedbacks = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } =
      await FinalFeedbackService.getFinalFeedbacks(req.query, req.user);
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getFinalFeedbackById = asyncHandler(async (req, res) => {
    const result = await FinalFeedbackService.getFinalFeedbackById(
      req.params.id,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  createFinalFeedback = asyncHandler(async (req, res) => {
    const result = await FinalFeedbackService.createFinalFeedback(
      req.body,
      req.user,
    );
    res.status(201).json(new ApiResponse(201, result));
  });

  updateFinalFeedback = asyncHandler(async (req, res) => {
    const result = await FinalFeedbackService.updateFinalFeedback(
      req.params.id,
      req.body,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  deleteFinalFeedback = asyncHandler(async (req, res) => {
    await FinalFeedbackService.deleteFinalFeedback(req.params.id, req.user);
    res.sendStatus(204);
  });
}

export default new FinalFeedbackController();
