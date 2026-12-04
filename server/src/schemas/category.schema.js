import { z } from "zod";

export const categorySchema = z.object({
  name: z
    .string("Tên danh mục phải là chữ")
    .trim()
    .min(2, "Tên danh mục ít nhất 2 ký tự")
    .max(50, "Tên danh mục tối đa 50 ký tự"),
});
