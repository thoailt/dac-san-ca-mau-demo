import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prisma } from "../db.js";
import { AppError } from "../services/order.service.js";

// Các cột trả cho client – KHÔNG BAO GIỜ trả password (dù đã băm)
const PUBLIC = { id: true, email: true, name: true, role: true };

// Ký token: payload nhỏ, KHÔNG bí mật (ai cầm token cũng đọc được)
function signToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN, // "1d" = 1 ngày
    },
  );
}

// POST /api/auth/register – body đã qua registerSchema
export async function register(req, res) {
  const { name, email, password } = req.data;
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) throw new AppError(409, "Email đã được đăng ký");
  const hash = await bcrypt.hash(password, 10); // 10 = độ khó (cost)
  const user = await prisma.user.create({
    data: { name, email, password: hash }, // role mặc định USER
    select: PUBLIC,
  });
  res.status(201).json({ user, token: signToken(user) });
}

// POST /api/auth/login
export async function login(req, res) {
  const { email, password } = req.data;
  const found = await prisma.user.findUnique({ where: { email } });
  // sai email hay sai mật khẩu đều báo CÙNG một câu
  // (không cho người lạ dò email nào đã có tài khoản)
  const ok = found && (await bcrypt.compare(password, found.password));
  if (!ok) throw new AppError(401, "Email hoặc mật khẩu không đúng");
  const user = {
    id: found.id,
    email,
    name: found.name,
    role: found.role,
  };
  res.json({ user, token: signToken(user) });
}

// GET /api/auth/me – requireAuth chạy trước: req.user lấy từ token
export async function me(req, res) {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: PUBLIC,
  });
  if (!user) throw new AppError(401, "Tài khoản không còn tồn tại");
  res.json(user);
}
