import jwt from "jsonwebtoken";

// Bắt buộc đăng nhập. Client gửi header:  Authorization: Bearer <token>
export function requireAuth(req, res, next) {
  const [type, token] = (req.headers.authorization ?? "").split(" ");
  if (type !== "Bearer" || !token) {
    return res.status(401).json({ message: "Bạn cần đăng nhập" });
  }
  try {
    // verify: kiểm tra CHỮ KÝ và HẠN DÙNG – sai hoặc hết hạn thì ném lỗi
    req.user = jwt.verify(token, process.env.JWT_SECRET); // { id, role, iat, exp }
    next();
  } catch (err) {
    const message =
      err.name === "TokenExpiredError"
        ? "Phiên đăng nhập đã hết hạn, hãy đăng nhập lại"
        : "Token không hợp lệ";
    res.status(401).json({ message });
  }
}

// Phân quyền – đặt SAU requireAuth:  requireRole("ADMIN")
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res
        .status(403)
        .json({ message: "Bạn không có quyền làm việc này" });
    }
    next();
  };
}
