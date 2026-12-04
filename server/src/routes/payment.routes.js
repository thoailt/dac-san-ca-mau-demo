import { Router } from "express";
import { z } from "zod";
import * as ctrl from "../controllers/payment.controller.js";
import { requireAuth } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";

const router = Router();
const paySchema = z.object({
  code: z.string("Thiếu mã đơn").min(1, "Thiếu mã đơn"),
});

router.post(
  "/vnpay",
  requireAuth,
  validate(paySchema),
  ctrl.createVnpay,
);
router.get("/vnpay-return", ctrl.vnpayReturn); // trình duyệt quay về
router.get("/vnpay-ipn", ctrl.vnpayIpn); // VNPay gọi server

export default router;
