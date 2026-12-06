// Buổi 11 – MoMo (môi trường TEST): tạo link thanh toán + KIỂM chữ ký (HMAC SHA256)
// Mẫu chính thức: https://github.com/momo-wallet/payment (thư mục nodejs)
import crypto from "node:crypto";

const ENDPOINT =
  process.env.MOMO_ENDPOINT ??
  "https://test-payment.momo.vn/v2/gateway/api/create";

// Chữ ký = HMAC SHA256(chuỗi "khóa=giá trị&…", secretKey) – chỉ server và MoMo biết secretKey.
// Thứ tự các trường do MoMo quy định (xếp A→Z), sai một ký tự là sai chữ ký.
export function sign(fields) {
  const raw = Object.entries(fields)
    .map(([k, v]) => `${k}=${v}`)
    .join("&");
  return crypto
    .createHmac("sha256", process.env.MOMO_SECRET_KEY)
    .update(raw)
    .digest("hex");
}

// Gọi API của MoMo → nhận payUrl (trang thanh toán của MoMo)
export async function createPayment({
  orderId,
  amount,
  orderInfo,
  redirectUrl,
  ipnUrl,
}) {
  const partnerCode = process.env.MOMO_PARTNER_CODE;
  const accessKey = process.env.MOMO_ACCESS_KEY;
  const requestId = orderId;
  const requestType = "payWithMethod"; // cho chọn: ví MoMo, thẻ ATM, thẻ quốc tế
  const extraData = "";
  const signature = sign({
    accessKey,
    amount,
    extraData,
    ipnUrl,
    orderId,
    orderInfo,
    partnerCode,
    redirectUrl,
    requestId,
    requestType,
  });
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      // Tường lửa của MoMo test chặn (403) một số User-Agent như "undici",
      // "curl" – server trên Render từng bị 403 → tự đặt tên riêng
      "User-Agent": "dac-san-ca-mau-server/1.0",
    },
    body: JSON.stringify({
      partnerCode,
      requestId,
      amount,
      orderId,
      orderInfo,
      redirectUrl,
      ipnUrl,
      requestType,
      extraData,
      autoCapture: true,
      lang: "vi",
      signature,
    }),
  });
  // Đọc dạng chữ trước: khi bị chặn, MoMo trả trang HTML (vd 403) chứ không phải JSON
  const text = await res.text();
  try {
    return JSON.parse(text); // { resultCode: 0, payUrl, message, … }
  } catch {
    console.error(`MoMo trả về HTTP ${res.status}:`, text.slice(0, 120));
    return {
      resultCode: -1,
      message:
        res.status === 403 // MoMo test chặn máy chủ đặt ngoài Việt Nam (vd Render)
          ? "cổng MoMo test chặn máy chủ này (HTTP 403) – hãy chạy thử thanh toán trên localhost"
          : `cổng MoMo trả về lỗi HTTP ${res.status}`,
    };
  }
}

// Dữ liệu MoMo gửi về (redirect của trình duyệt, IPN): tính lại chữ ký rồi so sánh
export function verify(q) {
  if (typeof q.signature !== "string") return false;
  const expected = sign({
    accessKey: process.env.MOMO_ACCESS_KEY,
    amount: q.amount,
    extraData: q.extraData,
    message: q.message,
    orderId: q.orderId,
    orderInfo: q.orderInfo,
    orderType: q.orderType,
    partnerCode: q.partnerCode,
    payType: q.payType,
    requestId: q.requestId,
    responseTime: q.responseTime,
    resultCode: q.resultCode,
    transId: q.transId,
  });
  const a = Buffer.from(expected, "hex");
  const b = Buffer.from(q.signature, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b); // so sánh an toàn
}
