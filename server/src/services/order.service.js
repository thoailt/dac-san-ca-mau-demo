import { prisma } from "../db.js";

// Lỗi nghiệp vụ kèm mã HTTP (Bài 5 trả thẳng mã này cho client)
export class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const ORDER_INCLUDE = {
  items: {
    select: {
      qty: true,
      price: true,
      product: { select: { name: true } },
    },
  },
};

// Đặt hàng: kiểm tra HẾT → trừ kho → tạo đơn + dòng; lỗi ở đâu cũng hoàn tác toàn bộ
// userId: lấy từ token (req.user.id) – KHÔNG lấy từ body
export async function placeOrder(customer, items, userId) {
  if (!Array.isArray(items) || items.length === 0)
    throw new AppError(400, "Đơn hàng chưa có sản phẩm");
  return prisma.$transaction(async (tx) => {
    let total = 0;
    const lines = [];
    for (const { productId, qty } of items) {
      if (!Number.isInteger(qty) || qty <= 0)
        throw new AppError(400, "Số lượng phải là số nguyên dương");
      const p = await tx.product.findUnique({
        where: { id: productId },
      });
      if (!p) throw new AppError(404, `Không có sản phẩm ${productId}`);
      if (p.stock < qty)
        throw new AppError(400, `"${p.name}" chỉ còn ${p.stock}`);
      await tx.product.update({
        where: { id: p.id },
        data: { stock: { decrement: qty } },
      });
      lines.push({ productId, qty, price: p.price });
      total += p.price * qty;
    }
    const count = await tx.order.count();
    return tx.order.create({
      data: {
        code: "DH" + String(count + 1).padStart(3, "0"),
        customerName: customer.name,
        phone: customer.phone,
        address: customer.address,
        total,
        userId,
        items: { create: lines },
      },
      include: ORDER_INCLUDE,
    });
  });
}

// Hủy đơn: chỉ đơn PENDING; trả lại tồn kho rồi đổi trạng thái
export async function cancelOrder(code) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { code },
      include: { items: true },
    });
    if (!order) throw new AppError(404, `Không có đơn ${code}`);
    if (order.status !== "PENDING")
      throw new AppError(
        400,
        `Đơn ${code} đang ${order.status}, không hủy được`,
      );
    for (const it of order.items) {
      await tx.product.update({
        where: { id: it.productId },
        data: { stock: { increment: it.qty } },
      });
    }
    return tx.order.update({
      where: { code },
      data: { status: "CANCELLED" },
      include: ORDER_INCLUDE,
    });
  });
}

export function findOrder(code) {
  return prisma.order.findUnique({
    where: { code },
    include: ORDER_INCLUDE,
  });
}

// Buổi 09: đơn hàng của MỘT người (mới nhất trước)
export function findOrdersOfUser(userId) {
  return prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: ORDER_INCLUDE,
  });
}
