import { Router } from "express";
import CompanyMentorController from "../controllers/companyMentorController.js";

const router = Router();

router.get("/", CompanyMentorController.getCompanyMentors);
router.get("/:id", CompanyMentorController.getCompanyMentorById);
router.post("/", CompanyMentorController.createCompanyMentor);
router.put("/:id", CompanyMentorController.updateCompanyMentor);
router.patch("/:id", CompanyMentorController.updateCompanyMentor);
router.delete("/:id", CompanyMentorController.deleteCompanyMentor);

export default router;
