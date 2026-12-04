import { Router } from "express";
import * as ctrl from "../controllers/order.controller.js";
import { validate } from "../middlewares/validate.js";
import { requireAuth } from "../middlewares/auth.js";
import { orderSchema } from "../schemas/order.schema.js";

const router = Router();
// Buổi 09: mọi API đơn hàng đều phải đăng nhập
router.use(requireAuth);

router.post("/", validate(orderSchema), ctrl.createOrder);
router.get("/mine", ctrl.myOrders); // đặt TRƯỚC "/:code"
router.get("/:code", ctrl.getOrder);
router.patch("/:code/cancel", ctrl.cancel);

export default router;
