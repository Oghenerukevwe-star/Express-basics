import express from "express";
import * as bookController from "../controller/book.controller.js";
import upload from "../middleware/multer.js";

const router = express.Router();

router.post("", upload.single("cover_page"), bookController.createBook);
router.get("/:id", bookController.getBookById);
router.get("", bookController.getBooks);
router.put("/:id", upload.single("cover_page"), bookController.updateBook);
router.delete("/:id", bookController.deleteBook);

export default router;
