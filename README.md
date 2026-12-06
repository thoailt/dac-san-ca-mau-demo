# Đặc sản Cà Mau

Web bán đặc sản Cà Mau – ví dụ mẫu môn Thiết kế & Phát triển Web (lớp chính quy). React + Vite + Tailwind · Express · PostgreSQL + Prisma.

## Bản chạy thật (deploy)

| Phần | Dịch vụ | Địa chỉ |
|---|---|---|
| Giao diện (client) | Vercel | https://dac-san-ca-mau-demo.vercel.app |
| API (server) | Render (gói miễn phí) | https://dac-san-ca-mau-api.onrender.com/api/health |
| CSDL | Neon (PostgreSQL) | – |

> Render gói miễn phí **ngủ sau 15 phút không ai dùng**: lần mở đầu tiên chờ khoảng 1 phút. Ảnh tải lên ở bản deploy **mất khi Render khởi động lại** (ổ đĩa tạm).

## Cấu trúc

```
server/   API Express + Prisma (cổng 3000)
client/   React + Vite (cổng 5173)
```

## Chạy trên máy

Cần Node.js 22+ và PostgreSQL.

```bash
# Terminal 1
cd server
npm install
copy .env.example .env        # sửa DATABASE_URL (mật khẩu PostgreSQL), JWT_SECRET
npx prisma migrate dev
npm run seed
npm run dev

# Terminal 2
cd client
npm install
copy .env.example .env
npm run dev                   # mở http://localhost:5173
```

Tài khoản mẫu (trên máy): **admin@camau.vn / admin123** (ADMIN) · **an@gmail.com / 123456** (USER).

## Thanh toán MoMo (môi trường test)

Dùng khóa test công khai của MoMo. Cổng MoMo test chặn (HTTP 403) máy chủ đặt ngoài Việt Nam, kể cả Render (Singapore), nên trên bản deploy nút thanh toán chỉ báo lỗi. Chạy thử thanh toán trên **localhost** (máy ở Việt Nam).
