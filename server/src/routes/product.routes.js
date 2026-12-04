import { Router } from "express";
import * as ctrl from "../controllers/product.controller.js";
import { validateId } from "../middlewares/validateId.js";
import { validate } from "../middlewares/validate.js";
import { requireAuth, requireRole } from "../middlewares/auth.js";
import { uploadImage } from "../middlewares/upload.js";
import {
  productSchema,
  productUpdateSchema,
  productQuerySchema,
} from "../schemas/product.schema.js";

const router = Router();
// Buổi 09: xem thì ai cũng xem được; THÊM, SỬA, XÓA chỉ ADMIN
const adminOnly = [requireAuth, requireRole("ADMIN")];

// validate(...) đứng TRƯỚC controller: dữ liệu sai bị chặn ở đây,
// controller chỉ lo việc chính
router.get(
  "/",
  validate(productQuerySchema, "query"),
  ctrl.getProducts,
);
router.get("/:id", validateId, ctrl.getProduct);
router.post(
  "/",
  adminOnly,
  validate(productSchema),
  ctrl.createProduct,
);
router.patch(
  "/:id",
  adminOnly,
  validateId,
  validate(productUpdateSchema),
  ctrl.updateProduct,
);
router.delete("/:id", adminOnly, validateId, ctrl.deleteProduct);
// Buổi 10: tải ảnh – FormData, ô "image"
router.post(
  "/:id/image",
  adminOnly,
  validateId,
  uploadImage,
  ctrl.uploadImage,
);

export default router;
