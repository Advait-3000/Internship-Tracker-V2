import UserService from "../services/userService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";

class UserController {
  getUsers = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } = await UserService.getAllUsers(
      req.query,
      req.user,
    );
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getUserByDepartmentId = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } =
      await UserService.getUsersByDepartmentId(
        req.params.departmentId,
        req.user,
        req.query,
      );
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getUserByRole = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } = await UserService.getUserByRole(
      req.params.roleId,
      req.user,
      req.query,
    );
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getFacultyStudents = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } =
      await UserService.getFacultyStudents(req.user, req.query);
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getStudents = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } = await UserService.getAllUsers(
      req.query,
      req.user,
      "student",
    );
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getFaculty = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } = await UserService.getAllUsers(
      req.query,
      req.user,
      "faculty",
    );
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getUserById = asyncHandler(async (req, res) => {
    const user = await UserService.getUserById(req.params.id, req.user);
    res.status(200).json(new ApiResponse(200, user));
  });

  getStudentById = asyncHandler(async (req, res) => {
    const user = await UserService.getUserById(
      req.params.id,
      req.user,
      "student",
    );
    res.status(200).json(new ApiResponse(200, user));
  });

  getFacultyById = asyncHandler(async (req, res) => {
    const user = await UserService.getUserById(
      req.params.id,
      req.user,
      "faculty",
    );
    res.status(200).json(new ApiResponse(200, user));
  });

  updateUser = asyncHandler(async (req, res) => {
    const user = await UserService.updateUser(
      req.params.id,
      req.body,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, user));
  });

  updateRole = asyncHandler(async (req, res) => {
    const user = await UserService.updateRole(
      req.params.id,
      req.body,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, user));
  });

  deleteUser = asyncHandler(async (req, res) => {
    await UserService.deleteUser(req.params.id, req.user);
    res.sendStatus(204);
  });
}
export default new UserController();
