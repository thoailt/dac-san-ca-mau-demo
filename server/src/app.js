// Đặc sản Cà Mau – app Express (Buổi 11: sẵn sàng deploy)
import express from "express";
import cors from "cors";
import productRoutes from "./routes/product.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import orderRoutes from "./routes/order.routes.js";
import authRoutes from "./routes/auth.routes.js";
import paymentRoutes from "./routes/payment.routes.js";
import chatRoutes from "./routes/chat.routes.js";
import { notFound, errorHandler } from "./middlewares/errors.js";

const app = express();
// Buổi 11: Render/Vercel đứng sau "proxy" → tin header X-Forwarded-For để
// req.ip là IP thật của khách (VNPay cần vnp_IpAddr)
app.set("trust proxy", 1);
// Buổi 11: CLIENT_URL có thể gồm NHIỀU địa chỉ, cách nhau dấu phẩy, vd:
// http://localhost:5173,https://dac-san-ca-mau.vercel.app
const origins = (process.env.CLIENT_URL ?? "")
  .split(",")
  .map((s) => s.trim());
app.use(cors({ origin: origins }));
app.use(express.json());
// Buổi 10: ảnh đã tải lên → <địa chỉ server>/uploads/<tên file>
// (Render miễn phí: ổ đĩa bị xóa mỗi lần deploy lại – xem Buổi 11)
app.use("/uploads", express.static("uploads"));

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/payment", paymentRoutes); // Buổi 11 – VNPay sandbox (cộng điểm)
app.use("/api/chat", chatRoutes); // Buổi 11 – chatbot AI (cộng điểm)

app.use(notFound);
app.use(errorHandler);

export default app;
