// Kết nối CSDL: tạo MỘT PrismaClient dùng chung cho cả dự án
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});
// Buổi 11: CSDL trên mây (Neon miễn phí) "ngủ" khi không ai dùng – thức dậy mất vài giây.
// Transaction mặc định chỉ chờ 2 giây → lỗi "Unable to start a transaction in the given time"
export const prisma = new PrismaClient({
  adapter,
  transactionOptions: { maxWait: 15_000, timeout: 20_000 },
});
