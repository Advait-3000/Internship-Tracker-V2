import { Router } from "express";
import DivisionController from "../controllers/divisionController.js";

const router = Router();

router.get("/", DivisionController.getDivisions);
router.get("/:id", DivisionController.getDivisionById);
router.post("/", DivisionController.createDivision);
router.put("/:id", DivisionController.updateDivision);
router.patch("/:id", DivisionController.updateDivision);
router.delete("/:id", DivisionController.deleteDivision);

export default router;
