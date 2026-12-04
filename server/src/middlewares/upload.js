import fs from "node:fs";
import multer from "multer";
import { AppError } from "../services/order.service.js";

// Thư mục lưu ảnh – tự tạo nếu chưa có (KHÔNG đưa lên GitHub)
export const UPLOAD_DIR = "uploads";
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Chỉ nhận 3 loại ảnh; đuôi file do server tự đặt
const TYPES = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  // Tên mới = thời điểm + số ngẫu nhiên: không trùng,
  // không dùng tên gốc người dùng gửi lên
  filename: (req, file, cb) => {
    const name = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    cb(null, name + TYPES[file.mimetype]);
  },
});

// .single("image"): nhận 1 file ở ô tên "image" của FormData
export const uploadImage = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // tối đa 2 MB
  fileFilter: (req, file, cb) => {
    if (TYPES[file.mimetype]) cb(null, true);
    else cb(new AppError(400, "Chỉ nhận ảnh JPG, PNG hoặc WEBP"));
  },
}).single("image");
