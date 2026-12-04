// Buổi 11 – Thanh toán MoMo (môi trường TEST, cộng điểm). Không dùng tiền thật.
import { prisma } from "../db.js";
import { AppError } from "../services/order.service.js";
import { createPayment, verify } from "../services/momo.js";

const CLIENT = (process.env.CLIENT_URL ?? "").split(",")[0].trim(); // địa chỉ đầu tiên
// "DH003-1796391395059" → "DH003" (phần sau dấu - cuối cùng là thời điểm bấm)
const codeOf = (orderId = "") =>
  orderId.slice(0, orderId.lastIndexOf("-"));

// POST /api/payment/momo  { code } – tạo link thanh toán cho ĐƠN CỦA TÔI
export async function createMomo(req, res) {
  if (!process.env.MOMO_PARTNER_CODE || !process.env.MOMO_SECRET_KEY) {
    throw new AppError(
      503,
      "Chưa cấu hình MoMo (MOMO_PARTNER_CODE, MOMO_ACCESS_KEY, MOMO_SECRET_KEY)",
    );
  }
  const order = await prisma.order.findUnique({
    where: { code: req.data.code },
  });
  if (!order || order.userId !== req.user.id) {
    throw new AppError(404, "Không tìm thấy đơn hàng");
  }
  if (order.paidAt) throw new AppError(400, "Đơn này đã thanh toán");
  if (order.status === "CANCELLED")
    throw new AppError(400, "Đơn đã hủy");
  const momo = await createPayment({
    orderId: `${order.code}-${Date.now()}`, // mỗi lần bấm một mã mới (MoMo cấm trùng)
    amount: order.total,
    orderInfo: `Thanh toan don hang ${order.code}`,
    redirectUrl: `${process.env.SERVER_URL}/api/payment/momo-return`,
    ipnUrl: `${process.env.SERVER_URL}/api/payment/momo-ipn`,
  });
  if (momo.resultCode !== 0) {
    throw new AppError(502, `MoMo từ chối: ${momo.message}`);
  }
  res.json({ url: momo.payUrl });
}

// Ghi nhận đã trả tiền (dùng chung cho IPN và redirect) – trả về true nếu hợp lệ
async function confirm(q) {
  if (!verify(q)) return false; // sai chữ ký: có người sửa dữ liệu → bỏ qua
  const order = await prisma.order.findUnique({
    where: { code: codeOf(q.orderId) },
  });
  if (!order || Number(q.amount) !== order.total) return false; // sai số tiền
  if (q.resultCode === "0" && !order.paidAt) {
    await prisma.order.update({
      where: { id: order.id },
      data: { paidAt: new Date(), payRef: String(q.transId) },
    });
  }
  return true;
}

// POST /api/payment/momo-ipn – máy chủ MoMo gọi THẲNG vào đây (JSON).
// Cần địa chỉ public → chỉ chạy được khi đã deploy (localhost thì MoMo không gọi tới được)
export async function momoIpn(req, res) {
  const body = { ...req.body, resultCode: String(req.body.resultCode) };
  await confirm(body);
  res.status(204).end(); // MoMo chỉ cần biết server đã nhận
}

// GET /api/payment/momo-return – TRÌNH DUYỆT của khách quay về sau khi trả tiền
export async function momoReturn(req, res) {
  const valid = await confirm(req.query); // localhost: không có IPN → ghi nhận ở đây
  const ok = valid && req.query.resultCode === "0";
  const page = valid
    ? `/don-hang/${encodeURIComponent(codeOf(req.query.orderId))}`
    : "/don-hang";
  res.redirect(`${CLIENT}${page}?thanh-toan=${ok ? "ok" : "loi"}`);
}
