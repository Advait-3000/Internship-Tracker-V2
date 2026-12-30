import { Router } from "express";
import BranchController from "../controllers/branchController.js";

const router = Router();

router.get("/", BranchController.getBranches);
router.get("/:id", BranchController.getBranchById);
router.post("/", BranchController.createBranch);
router.put("/:id", BranchController.updateBranch);
router.patch("/:id", BranchController.updateBranch);
router.delete("/:id", BranchController.deleteBranch);

export default router;
