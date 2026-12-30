import DivisionService from "../services/divisionService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";

class DivisionController {
  getDivisions = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } =
      await DivisionService.getDivisions(req.query, req.user);
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getDivisionById = asyncHandler(async (req, res) => {
    const result = await DivisionService.getDivisionById(
      req.params.id,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  createDivision = asyncHandler(async (req, res) => {
    const result = await DivisionService.createDivision(req.body, req.user);
    res.status(201).json(new ApiResponse(201, result));
  });

  updateDivision = asyncHandler(async (req, res) => {
    const result = await DivisionService.updateDivision(
      req.params.id,
      req.body,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  deleteDivision = asyncHandler(async (req, res) => {
    await DivisionService.deleteDivision(req.params.id, req.user);
    res.sendStatus(204);
  });
}

export default new DivisionController();
