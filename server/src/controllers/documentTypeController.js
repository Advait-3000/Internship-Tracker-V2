import DocumentTypeService from "../services/documentTypeService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";

class DocumentTypeController {
  getDocumentTypes = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } =
      await DocumentTypeService.getDocumentTypes(req.query, req.user);
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getDocumentTypeById = asyncHandler(async (req, res) => {
    const result = await DocumentTypeService.getDocumentTypeById(
      req.params.id,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  createDocumentType = asyncHandler(async (req, res) => {
    const result = await DocumentTypeService.createDocumentType(
      req.body,
      req.user,
    );
    res.status(201).json(new ApiResponse(201, result));
  });

  updateDocumentType = asyncHandler(async (req, res) => {
    const result = await DocumentTypeService.updateDocumentType(
      req.params.id,
      req.body,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  deleteDocumentType = asyncHandler(async (req, res) => {
    await DocumentTypeService.deleteDocumentType(req.params.id, req.user);
    res.sendStatus(204);
  });
}

export default new DocumentTypeController();
