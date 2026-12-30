import RoleService from "../services/roleService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";

class RoleController {
  getRoles = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } = await RoleService.getRoles(
      req.query,
      req.user,
    );
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getRoleById = asyncHandler(async (req, res) => {
    const result = await RoleService.getRoleById(req.params.id, req.user);
    res.status(200).json(new ApiResponse(200, result));
  });
}

export default new RoleController();
