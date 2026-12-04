import { z } from "zod";

// Đơn hàng: object lồng object (customer) và mảng object (items)
export const orderSchema = z.object({
  customer: z.object(
    {
      name: z.string("Nhập họ tên").trim().min(2, "Nhập họ tên"),
      phone: z
        .string("Nhập số điện thoại")
        .regex(/^0\d{9}$/, "SĐT gồm 10 số, bắt đầu bằng 0"),
      address: z
        .string("Nhập địa chỉ")
        .trim()
        .min(5, "Địa chỉ quá ngắn"),
    },
    "Thiếu thông tin khách hàng",
  ),
  items: z
    .array(
      z.object({
        productId: z.int("productId phải là số nguyên"),
        qty: z
          .int("Số lượng phải là số nguyên")
          .min(1, "Số lượng ít nhất là 1"),
      }),
      "items phải là mảng",
    )
    .min(1, "Đơn hàng chưa có sản phẩm"),
});
