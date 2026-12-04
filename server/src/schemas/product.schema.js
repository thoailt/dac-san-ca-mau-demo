import { z } from "zod";

// Luật dữ liệu của sản phẩm – viết MỘT lần, dùng cho POST, PATCH (và cho form React)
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

// Tham số trên URL (?page=2) luôn là CHUỖI → z.coerce đổi sang số trước khi kiểm tra
export const productQuerySchema = z.object({
  category: z.string().optional(),
  q: z.string().trim().optional(),
  minPrice: z.coerce
    .number("minPrice phải là số")
    .int()
    .min(0)
    .optional(),
  maxPrice: z.coerce
    .number("maxPrice phải là số")
    .int()
    .min(0)
    .optional(),
  sort: z
    .enum(
      ["price_asc", "price_desc", "name", "newest"],
      "sort chỉ nhận: price_asc, price_desc, name, newest",
    )
    .optional(),
  page: z.coerce.number("page phải là số").int().min(1).default(1),
  limit: z.coerce
    .number("limit phải là số")
    .int()
    .min(1)
    .max(50)
    .default(6),
});
