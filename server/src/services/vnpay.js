// Buổi 11 – VNPay sandbox: tạo link thanh toán + KIỂM chữ ký (HMAC SHA512)
// Tài liệu: https://sandbox.vnpayment.vn/apis/docs/thanh-toan-pay/pay.html
import crypto from "node:crypto";

const VNP_URL = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";

// Tên tham số xếp A→Z, nối "khóa=giá trị" bằng & (mã hóa URL, khoảng trắng → +)
// – đúng cách mẫu code của VNPay làm, sai một ký tự là sai chữ ký
export function toQuery(params) {
  return Object.keys(params)
    .sort()
    .map((k) => {
      const v = encodeURIComponent(params[k]).replace(/%20/g, "+");
      return `${encodeURIComponent(k)}=${v}`;
    })
    .join("&");
}

// Chữ ký = HMAC SHA512(chuỗi trên, khóa bí mật) – chỉ server và VNPay biết khóa
export function sign(params, secret = process.env.VNP_HASH_SECRET) {
  return crypto
    .createHmac("sha512", secret)
    .update(toQuery(params), "utf8")
    .digest("hex");
}

// Giờ Việt Nam (GMT+7) dạng yyyyMMddHHmmss, vd 20261204103111
function vnTime(date) {
  const vn = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  return vn.toISOString().replace(/\D/g, "").slice(0, 14);
}

export function createPaymentUrl({
  txnRef,
  amount,
  info,
  ip,
  returnUrl,
}) {
  const now = new Date();
  const params = {
    vnp_Version: "2.1.0",
    vnp_Command: "pay",
    vnp_TmnCode: process.env.VNP_TMN_CODE,
    vnp_Amount: amount * 100, // VNPay yêu cầu nhân 100: 450.000 đ → 45000000
    vnp_CurrCode: "VND",
    vnp_TxnRef: txnRef, // mã giao dịch – KHÔNG được trùng trong ngày
    vnp_OrderInfo: info, // không dấu, không ký tự đặc biệt
    vnp_OrderType: "other",
    vnp_Locale: "vn",
    vnp_ReturnUrl: returnUrl,
    vnp_IpAddr: ip,
    vnp_CreateDate: vnTime(now),
    vnp_ExpireDate: vnTime(new Date(now.getTime() + 15 * 60 * 1000)), // 15 phút
  };
  return `${VNP_URL}?${toQuery(params)}&vnp_SecureHash=${sign(params)}`;
}

// Dữ liệu VNPay gửi về (return URL, IPN): tính lại chữ ký rồi so với vnp_SecureHash
export function verify(query) {
  const { vnp_SecureHash, vnp_SecureHashType, ...rest } = query;
  if (typeof vnp_SecureHash !== "string") return false;
  const params = Object.fromEntries(
    Object.entries(rest).filter(([k]) => k.startsWith("vnp_")),
  );
  const a = Buffer.from(sign(params), "hex");
  const b = Buffer.from(vnp_SecureHash.toLowerCase(), "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b); // so sánh an toàn
}
