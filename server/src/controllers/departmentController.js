import DepartmentService from "../services/departmentService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";

class DepartmentController {
  getDepartments = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } =
      await DepartmentService.getDepartments(req.query, req.user);
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getDepartmentById = asyncHandler(async (req, res) => {
    const result = await DepartmentService.getDepartmentById(
      req.params.id,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  createDepartment = asyncHandler(async (req, res) => {
    const result = await DepartmentService.createDepartment(req.body, req.user);
    res.status(201).json(new ApiResponse(201, result));
  });

  updateDepartment = asyncHandler(async (req, res) => {
    const result = await DepartmentService.updateDepartment(
      req.params.id,
      req.body,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  deleteDepartment = asyncHandler(async (req, res) => {
    await DepartmentService.deleteDepartment(req.params.id, req.user);
    res.sendStatus(204);
  });
}

export default new DepartmentController();
