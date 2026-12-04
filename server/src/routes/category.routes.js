import { Router } from "express";
import * as ctrl from "../controllers/category.controller.js";
import { validateId } from "../middlewares/validateId.js";
import { validate } from "../middlewares/validate.js";
import { requireAuth, requireRole } from "../middlewares/auth.js";
import { categorySchema } from "../schemas/category.schema.js";

const router = Router();
const adminOnly = [requireAuth, requireRole("ADMIN")];

router.get("/", ctrl.getCategories);
router.get("/:id/products", validateId, ctrl.getCategoryProducts);
router.post(
  "/",
  adminOnly,
  validate(categorySchema),
  ctrl.createCategory,
);
router.delete("/:id", adminOnly, validateId, ctrl.deleteCategory);

export default router;
