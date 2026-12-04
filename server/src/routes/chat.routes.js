import { Router } from "express";
import { z } from "zod";
import * as ctrl from "../controllers/chat.controller.js";
import { requireAuth } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";

const router = Router();
// Giới hạn: tối đa 10 tin, mỗi tin 500 ký tự, tin đầu là của người dùng
const chatSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z
          .string()
          .trim()
          .min(1, "Tin nhắn trống")
          .max(500, "Tối đa 500 ký tự"),
      }),
    )
    .min(1)
    .max(10)
    // m[0]?. – mảng rỗng thì m[0] là undefined (đã bị .min(1) báo lỗi), không làm sập server
    .refine(
      (m) => m[0]?.role === "user",
      "Tin đầu tiên phải của người dùng",
    ),
});

// Phải đăng nhập: mỗi câu hỏi tốn tiền gọi API → không mở cho người lạ
router.post("/", requireAuth, validate(chatSchema), ctrl.chat);

export default router;
