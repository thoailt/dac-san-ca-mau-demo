// Middleware dùng chung: kiểm tra req.body (hoặc req.query) bằng một schema Zod
// – sai  → 400 kèm lỗi TỪNG TRƯỜNG: { "name": "...", "customer.phone": "..." }
// – đúng → req.data = dữ liệu đã làm sạch (bỏ trường lạ, cắt khoảng trắng, đổi kiểu)
export function validate(schema, source = "body") {
  return (req, res, next) => {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) {
      const errors = {};
      for (const issue of result.error.issues) {
        errors[issue.path.join(".")] ??= issue.message; // mỗi trường lấy lỗi đầu tiên
      }
      return res
        .status(400)
        .json({ message: "Dữ liệu không hợp lệ", errors });
    }
    req.data = result.data;
    next();
  };
}
