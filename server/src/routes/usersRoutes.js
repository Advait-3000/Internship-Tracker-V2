import { Router } from "express";
import UserController from "../controllers/userController.js";

const router = Router();
router.get("/users", UserController.getUsers);
router.get(
  "/users/department/:departmentId",
  UserController.getUserByDepartmentId,
);
router.get("/users/role/:roleId", UserController.getUserByRole);
router.get("/users/faculty/students", UserController.getFacultyStudents);
router.get(["/users/:id", "/profiles/:id"], UserController.getUserById);
router.put(["/users/:id", "/profiles/:id"], UserController.updateUser);
router.patch("/users/:id/role", UserController.updateRole);
router.delete("/users/:id", UserController.deleteUser);
router.get("/students", UserController.getStudents);
router.get("/students/:id", UserController.getStudentById);
router.get("/faculty", UserController.getFaculty);
router.get("/faculty/:id", UserController.getFacultyById);
export default router;
