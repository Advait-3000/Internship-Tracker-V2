import DocumentService from "../services/documentService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";

class DocumentController {
  getDocuments = asyncHandler(async (req, res) => {
    const { records, page, limit, hasMore } =
      await DocumentService.getDocuments(req.query, req.user);
    res
      .status(200)
      .json({ ...new ApiResponse(200, records), page, limit, hasMore });
  });

  getDocumentById = asyncHandler(async (req, res) => {
    const result = await DocumentService.getDocumentById(
      req.params.id,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  createDocument = asyncHandler(async (req, res) => {
    const result = await DocumentService.createDocument(req.body, req.user);
    res.status(201).json(new ApiResponse(201, result));
  });

  updateDocument = asyncHandler(async (req, res) => {
    const result = await DocumentService.updateDocument(
      req.params.id,
      req.body,
      req.user,
    );
    res.status(200).json(new ApiResponse(200, result));
  });

  deleteDocument = asyncHandler(async (req, res) => {
    await DocumentService.deleteDocument(req.params.id, req.user);
    res.sendStatus(204);
  });
}

export default new DocumentController();
