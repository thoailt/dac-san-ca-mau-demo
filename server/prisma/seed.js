// Dữ liệu mẫu – chạy: npx prisma db seed   (hoặc npm run seed)
import bcrypt from "bcrypt";
import { prisma } from "../src/db.js";

// [tên, giá, tồn kho, đơn vị, ảnh] – ảnh nằm trong client/public/img (Buổi 08) theo từng danh mục
const data = {
  "Hải sản tươi": [["Cua Cà Mau", 450000, 12, "con", "/img/cua.jpg"]],
  "Đồ khô": [
    ["Tôm khô Rạch Gốc", 380000, 25, "500 g", "/img/tom-kho.jpg"],
    ["Khô cá sặc", 220000, 30, "500 g", "/img/kho-ca.jpg"],
    ["Mực khô", 650000, 8, "500 g", "/img/muc-kho.jpg"],
  ],
  "Bánh kẹo": [
    [
      "Bánh phồng tôm",
      85000,
      40,
      "gói 500 g",
      "/img/banh-phong-tom.jpg",
    ],
    ["Kẹo dừa", 45000, 50, "hộp 400 g", "/img/keo-dua.jpg"],
    ["Bánh pía", 70000, 0, "hộp 4 cái", "/img/banh-pia.jpg"],
  ],
  "Đặc sản khác": [
    [
      "Mật ong rừng U Minh",
      300000,
      15,
      "chai 500 ml",
      "/img/mat-ong.jpg",
    ],
    [
      "Nước mắm Sông Đốc",
      120000,
      20,
      "chai 1 lít",
      "/img/nuoc-mam.jpg",
    ],
  ],
};

// Xóa sạch dữ liệu cũ, đếm id lại từ 1 → chạy lại bao nhiêu lần cũng ra giống nhau
await prisma.$executeRaw`TRUNCATE "OrderItem", "Order", "Product", "Category", "User" RESTART IDENTITY CASCADE`;

for (const [name, products] of Object.entries(data)) {
  // tạo danh mục KÈM các sản phẩm của nó (nested create) – Prisma tự điền categoryId
  await prisma.category.create({
    data: {
      name,
      products: {
        create: products.map(([name, price, stock, unit, image]) => ({
          name,
          price,
          stock,
          unit,
          image,
        })),
      },
    },
  });
}

// Buổi 09: 2 tài khoản mẫu – mật khẩu được BĂM trước khi lưu
// Buổi 11: bản deploy KHÔNG dùng admin123 – đặt ADMIN_PASSWORD khi seed CSDL Neon
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "admin123";
const users = [
  ["Quản trị viên", "admin@camau.vn", ADMIN_PASSWORD, "ADMIN"],
  ["Nguyễn Văn An", "an@gmail.com", "123456", "USER"],
];
for (const [name, email, password, role] of users) {
  const hash = await bcrypt.hash(password, 10);
  await prisma.user.create({
    data: { name, email, password: hash, role },
  });
}

const categories = await prisma.category.count();
const products = await prisma.product.count();
console.log(`Đã tạo ${categories} danh mục, ${products} sản phẩm`);
const shown = process.env.ADMIN_PASSWORD
  ? "<ADMIN_PASSWORD>"
  : "admin123";
console.log(
  `Tài khoản: admin@camau.vn / ${shown} (ADMIN) · an@gmail.com / 123456 (USER)`,
);
await prisma.$disconnect();
