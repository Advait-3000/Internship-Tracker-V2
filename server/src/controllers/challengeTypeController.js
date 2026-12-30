import ChallengeTypeService from "../services/challengeTypeService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";

class ChallengeTypeController {
  getChallengeTypes = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } =
      await ChallengeTypeService.getChallengeTypes(req.query, req.user);
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getChallengeTypeById = asyncHandler(async (req, res) => {
    const result = await ChallengeTypeService.getChallengeTypeById(
      req.params.id,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  createChallengeType = asyncHandler(async (req, res) => {
    const result = await ChallengeTypeService.createChallengeType(
      req.body,
      req.user,
    );
    res.status(201).json(new ApiResponse(201, result));
  });

  updateChallengeType = asyncHandler(async (req, res) => {
    const result = await ChallengeTypeService.updateChallengeType(
      req.params.id,
      req.body,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  deleteChallengeType = asyncHandler(async (req, res) => {
    await ChallengeTypeService.deleteChallengeType(req.params.id, req.user);
    res.sendStatus(204);
  });
}

export default new ChallengeTypeController();
