import { z } from "zod";

// cắt khoảng trắng, đổi chữ thường RỒI mới kiểm tra dạng email
// ("  An@Gmail.com " và "an@gmail.com" là một tài khoản)
const email = z
  .string("Nhập email")
  .trim()
  .toLowerCase()
  .pipe(z.email("Email không hợp lệ"));

export const registerSchema = z.object({
  name: z.string("Nhập họ tên").trim().min(2, "Họ tên ít nhất 2 ký tự"),
  email,
  password: z
    .string("Nhập mật khẩu")
    .min(6, "Mật khẩu ít nhất 6 ký tự")
    .max(72, "Mật khẩu tối đa 72 ký tự"), // bcrypt chỉ dùng 72 byte đầu
});

export const loginSchema = z.object({
  email,
  password: z.string("Nhập mật khẩu").min(1, "Nhập mật khẩu"),
});
