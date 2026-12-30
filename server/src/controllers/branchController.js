import BranchService from "../services/branchService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";

class BranchController {
  getBranches = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } = await BranchService.getBranches(
      req.query,
      req.user,
    );
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getBranchById = asyncHandler(async (req, res) => {
    const result = await BranchService.getBranchById(req.params.id, req.user);
    res.status(200).json(new ApiResponse(200, result));
  });

  createBranch = asyncHandler(async (req, res) => {
    const result = await BranchService.createBranch(req.body, req.user);
    res.status(201).json(new ApiResponse(201, result));
  });

  updateBranch = asyncHandler(async (req, res) => {
    const result = await BranchService.updateBranch(
      req.params.id,
      req.body,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  deleteBranch = asyncHandler(async (req, res) => {
    await BranchService.deleteBranch(req.params.id, req.user);
    res.sendStatus(204);
  });
}

export default new BranchController();
