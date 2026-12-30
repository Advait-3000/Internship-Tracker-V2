import { Router } from "express";
import DocumentTypeController from "../controllers/documentTypeController.js";

const router = Router();

router.get("/", DocumentTypeController.getDocumentTypes);
router.get("/:id", DocumentTypeController.getDocumentTypeById);
router.post("/", DocumentTypeController.createDocumentType);
router.put("/:id", DocumentTypeController.updateDocumentType);
router.patch("/:id", DocumentTypeController.updateDocumentType);
router.delete("/:id", DocumentTypeController.deleteDocumentType);

export default router;
