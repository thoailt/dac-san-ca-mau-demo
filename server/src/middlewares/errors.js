import multer from "multer";

export function notFound(req, res) {
  const message = `Không có API ${req.method} ${req.originalUrl}`;
  res.status(404).json({ message });
}

// Lỗi cuối cùng: lỗi nghiệp vụ (err.status) và lỗi Prisma (err.code) → mã HTTP
export function errorHandler(err, req, res, next) {
  if (err.type === "entity.parse.failed") {
    return res
      .status(400)
      .json({ message: "Body không phải JSON hợp lệ" });
  }
  // Buổi 10: lỗi của multer (file quá lớn, sai tên ô…)
  if (err instanceof multer.MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Ảnh tối đa 2 MB"
        : `Lỗi tải file: ${err.message}`;
    return res.status(400).json({ message });
  }
  if (err.status)
    return res.status(err.status).json({ message: err.message });
  if (err.code === "P2025")
    return res.status(404).json({ message: "Không tìm thấy dữ liệu" });
  if (err.code === "P2002")
    return res.status(409).json({ message: "Dữ liệu bị trùng" });
  if (err.code === "P2003")
    return res
      .status(409)
      .json({ message: "Dữ liệu đang được dùng ở bảng khác" });
  console.error("✖", err.message);
  res.status(500).json({ message: "Lỗi server, vui lòng thử lại sau" });
}
