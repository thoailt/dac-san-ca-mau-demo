// Đặc sản Cà Mau – điểm chạy server
import app from "./app.js";

// Buổi 11: Render tự đặt biến PORT (vd 10000) – máy mình không đặt thì dùng 3000
const PORT = process.env.PORT ?? 3000;
app.listen(PORT, (error) => {
  if (error) throw error;
  console.log(`Server chạy ở cổng ${PORT}`);
});
