import CompanyMentorService from "../services/companyMentorService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";

class CompanyMentorController {
  getCompanyMentors = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } =
      await CompanyMentorService.getCompanyMentors(req.query, req.user);
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getCompanyMentorById = asyncHandler(async (req, res) => {
    const result = await CompanyMentorService.getCompanyMentorById(
      req.params.id,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  createCompanyMentor = asyncHandler(async (req, res) => {
    const result = await CompanyMentorService.createCompanyMentor(
      req.body,
      req.user,
    );
    res.status(201).json(new ApiResponse(201, result));
  });

  updateCompanyMentor = asyncHandler(async (req, res) => {
    const result = await CompanyMentorService.updateCompanyMentor(
      req.params.id,
      req.body,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  deleteCompanyMentor = asyncHandler(async (req, res) => {
    await CompanyMentorService.deleteCompanyMentor(req.params.id, req.user);
    res.sendStatus(204);
  });
}

export default new CompanyMentorController();
