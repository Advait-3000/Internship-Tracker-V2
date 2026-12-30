import { Router } from "express";
import CompanyController from "../controllers/companyController.js";

const router = Router();

router.get("/", CompanyController.getCompanies);
router.get("/:id", CompanyController.getCompanyById);
router.post("/", CompanyController.createCompany);
router.put("/:id", CompanyController.updateCompany);
router.patch("/:id", CompanyController.updateCompany);
router.delete("/:id", CompanyController.deleteCompany);

export default router;
