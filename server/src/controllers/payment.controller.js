// Buổi 11 – Thanh toán VNPay sandbox (cộng điểm). Chỉ dùng môi trường THỬ, thẻ test.
import { prisma } from "../db.js";
import { AppError } from "../services/order.service.js";
import { createPaymentUrl, verify } from "../services/vnpay.js";

const CLIENT = (process.env.CLIENT_URL ?? "").split(",")[0].trim(); // địa chỉ đầu tiên
// "DH003-1764822671000" → "DH003" (phần sau dấu - cuối cùng là thời điểm bấm)
const codeOf = (txnRef = "") =>
  txnRef.slice(0, txnRef.lastIndexOf("-"));

// POST /api/payment/vnpay  { code } – tạo link thanh toán cho ĐƠN CỦA TÔI
export async function createVnpay(req, res) {
  if (!process.env.VNP_TMN_CODE || !process.env.VNP_HASH_SECRET) {
    throw new AppError(
      503,
      "Chưa cấu hình VNPay (VNP_TMN_CODE, VNP_HASH_SECRET)",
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
  const url = createPaymentUrl({
    txnRef: `${order.code}-${Date.now()}`, // mỗi lần bấm một mã mới
    amount: order.total,
    info: `Thanh toan don hang ${order.code}`,
    ip: req.ip,
    returnUrl: `${process.env.SERVER_URL}/api/payment/vnpay-return`,
  });
  res.json({ url });
}

// Kiểm tra theo thứ tự VNPay quy định → { RspCode, Message } (dùng cho IPN)
async function confirm(q) {
  if (!verify(q))
    return { RspCode: "97", Message: "Invalid signature" };
  const order = await prisma.order.findUnique({
    where: { code: codeOf(q.vnp_TxnRef) },
  });
  if (!order) return { RspCode: "01", Message: "Order not found" };
  if (Number(q.vnp_Amount) !== order.total * 100) {
    return { RspCode: "04", Message: "Invalid amount" };
  }
  if (order.paidAt)
    return { RspCode: "02", Message: "Order already confirmed" };
  if (q.vnp_ResponseCode === "00" && q.vnp_TransactionStatus === "00") {
    await prisma.order.update({
      where: { id: order.id },
      data: { paidAt: new Date(), payRef: q.vnp_TransactionNo },
    });
  }
  return { RspCode: "00", Message: "Confirm Success" };
}

// GET /api/payment/vnpay-ipn – máy chủ VNPay gọi THẲNG vào đây (cần địa chỉ public:
// chỉ chạy được khi đã deploy và khai báo IPN URL trên trang quản lý của VNPay)
export async function vnpayIpn(req, res) {
  try {
    res.json(await confirm(req.query));
  } catch {
    res.json({ RspCode: "99", Message: "Unknown error" });
  }
}

// GET /api/payment/vnpay-return – TRÌNH DUYỆT của khách quay về sau khi trả tiền
export async function vnpayReturn(req, res) {
  const valid = verify(req.query);
  const ok = valid && req.query.vnp_ResponseCode === "00";
  // Trên localhost VNPay không gọi được IPN → ghi nhận luôn ở đây
  // (confirm đã kiểm chữ ký + số tiền; IPN có gọi sau cũng không ghi 2 lần)
  if (ok) await confirm(req.query);
  const code = valid ? codeOf(req.query.vnp_TxnRef) : "";
  res.redirect(
    `${CLIENT}/don-hang/${encodeURIComponent(code)}?thanh-toan=${ok ? "ok" : "loi"}`,
  );
}
