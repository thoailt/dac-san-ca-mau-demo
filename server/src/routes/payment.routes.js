import { Router } from "express";
import { z } from "zod";
import * as ctrl from "../controllers/payment.controller.js";
import { requireAuth } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";

const router = Router();
const paySchema = z.object({
  code: z.string("Thiếu mã đơn").min(1, "Thiếu mã đơn"),
});

router.post("/momo", requireAuth, validate(paySchema), ctrl.createMomo);
router.get("/momo-return", ctrl.momoReturn); // trình duyệt quay về
router.post("/momo-ipn", ctrl.momoIpn); // máy chủ MoMo báo kết quả

export default router;
