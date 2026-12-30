import MentorReviewService from "../services/mentorReviewService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";

class MentorReviewController {
  getMentorReviews = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } =
      await MentorReviewService.getMentorReviews(req.query, req.user);
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getMentorReviewById = asyncHandler(async (req, res) => {
    const result = await MentorReviewService.getMentorReviewById(
      req.params.id,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  createMentorReview = asyncHandler(async (req, res) => {
    const result = await MentorReviewService.createMentorReview(
      req.body,
      req.user,
    );
    res.status(201).json(new ApiResponse(201, result));
  });

  updateMentorReview = asyncHandler(async (req, res) => {
    const result = await MentorReviewService.updateMentorReview(
      req.params.id,
      req.body,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  deleteMentorReview = asyncHandler(async (req, res) => {
    await MentorReviewService.deleteMentorReview(req.params.id, req.user);
    res.sendStatus(204);
  });
}

export default new MentorReviewController();
