import { Router } from "express";
import DepartmentController from "../controllers/departmentController.js";

const router = Router();

router.get("/", DepartmentController.getDepartments);
router.get("/:id", DepartmentController.getDepartmentById);
router.post("/", DepartmentController.createDepartment);
router.put("/:id", DepartmentController.updateDepartment);
router.patch("/:id", DepartmentController.updateDepartment);
router.delete("/:id", DepartmentController.deleteDepartment);

export default router;
