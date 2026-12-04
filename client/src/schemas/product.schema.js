import { z } from "zod";

// CHÉP từ server/src/schemas/product.schema.js – form kiểm tra đúng luật server dùng
// (sai thì báo ngay, không cần gửi yêu cầu lên server)
export const productSchema = z.object({
  name: z
    .string("Tên phải là chữ")
    .trim()
    .min(2, "Tên ít nhất 2 ký tự")
    .max(100, "Tên tối đa 100 ký tự"),
  price: z.int("Giá phải là số nguyên").positive("Giá phải lớn hơn 0"),
  stock: z
    .int("Tồn kho phải là số nguyên")
    .min(0, "Tồn kho không được âm")
    .optional(),
  unit: z.string().trim().max(20, "Đơn vị tối đa 20 ký tự").optional(),
  image: z.string().trim().optional(),
  categoryId: z.int("Chọn danh mục").positive("Chọn danh mục"),
});

// PATCH: trường nào cũng KHÔNG bắt buộc – nhưng có gửi thì vẫn phải đúng luật
export const productUpdateSchema = productSchema.partial();
