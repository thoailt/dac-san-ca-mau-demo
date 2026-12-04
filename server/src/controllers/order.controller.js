import {
  placeOrder,
  cancelOrder,
  findOrder,
  findOrdersOfUser,
} from "../services/order.service.js";
import { AppError } from "../services/order.service.js";

// Chủ đơn hoặc ADMIN mới được xem / hủy
async function ownOrder(code, user) {
  const order = await findOrder(code);
  if (!order) throw new AppError(404, "Không tìm thấy đơn hàng");
  if (order.userId !== user.id && user.role !== "ADMIN") {
    throw new AppError(403, "Đây không phải đơn hàng của bạn");
  }
  return order;
}

// POST /api/orders – người đặt = người đang đăng nhập (req.user từ token)
export async function createOrder(req, res) {
  const { customer, items } = req.data;
  const order = await placeOrder(customer, items, req.user.id);
  res.status(201).json(order);
}

// GET /api/orders/mine – đơn hàng của tôi
export async function myOrders(req, res) {
  res.json(await findOrdersOfUser(req.user.id));
}

// GET /api/orders/:code
export async function getOrder(req, res) {
  res.json(await ownOrder(req.params.code, req.user));
}

// PATCH /api/orders/:code/cancel
export async function cancel(req, res) {
  await ownOrder(req.params.code, req.user);
  res.json(await cancelOrder(req.params.code));
}
