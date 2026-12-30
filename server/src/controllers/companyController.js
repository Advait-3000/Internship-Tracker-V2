import CompanyService from "../services/companyService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";

class CompanyController {
  getCompanies = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } = await CompanyService.getCompanies(
      req.query,
      req.user,
    );
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getCompanyById = asyncHandler(async (req, res) => {
    const result = await CompanyService.getCompanyById(req.params.id, req.user);
    res.status(200).json(new ApiResponse(200, result));
  });

  createCompany = asyncHandler(async (req, res) => {
    const result = await CompanyService.createCompany(req.body, req.user);
    res.status(201).json(new ApiResponse(201, result));
  });

  updateCompany = asyncHandler(async (req, res) => {
    const result = await CompanyService.updateCompany(
      req.params.id,
      req.body,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  deleteCompany = asyncHandler(async (req, res) => {
    await CompanyService.deleteCompany(req.params.id, req.user);
    res.sendStatus(204);
  });
}

export default new CompanyController();
