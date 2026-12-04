import fs from "node:fs/promises";
import { prisma } from "../db.js";
import { AppError } from "../services/order.service.js";

const SORTS = {
  price_asc: { price: "asc" },
  price_desc: { price: "desc" },
  name: { name: "asc" },
  newest: { createdAt: "desc" },
};
// Các cột trả về cho React (kèm id + tên danh mục)
const SELECT = {
  id: true,
  name: true,
  price: true,
  stock: true,
  unit: true,
  image: true,
  category: { select: { id: true, name: true } },
};

// GET /api/products – req.data là query ĐÃ qua Zod
// (page, limit đã là SỐ; sort đã đúng)
export async function getProducts(req, res) {
  const { category, q, minPrice, maxPrice, sort, page, limit } =
    req.data;
  const where = {};
  if (category) where.category = { name: category };
  // Buổi 10: tìm trong tên sản phẩm HOẶC tên danh mục
  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { category: { name: { contains: q, mode: "insensitive" } } },
    ];
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = { gte: minPrice, lte: maxPrice }; // undefined → Prisma bỏ qua
  }
  const [data, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      orderBy: SORTS[sort] ?? { id: "asc" },
      skip: (page - 1) * limit,
      take: limit,
      select: SELECT,
    }),
    prisma.product.count({ where }),
  ]);
  res.json({
    data,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  });
}

// GET /api/products/:id
export async function getProduct(req, res) {
  const product = await prisma.product.findUnique({
    where: { id: req.id },
    select: { ...SELECT, createdAt: true },
  });
  if (!product) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  }
  res.json(product);
}

async function checkCategory(categoryId) {
  if (categoryId === undefined) return;
  const exists = await prisma.category.findUnique({
    where: { id: categoryId },
  });
  if (!exists)
    throw new AppError(400, `Danh mục ${categoryId} không tồn tại`);
}

// POST /api/products – validate(productSchema) chạy trước
// → req.data sạch, đúng kiểu
export async function createProduct(req, res) {
  await checkCategory(req.data.categoryId);
  const product = await prisma.product.create({
    data: req.data,
    select: SELECT,
  });
  res.status(201).json(product);
}

// PATCH /api/products/:id – chỉ có những trường client gửi (partial)
export async function updateProduct(req, res) {
  await checkCategory(req.data.categoryId);
  const product = await prisma.product.update({
    where: { id: req.id },
    data: req.data,
    select: SELECT,
  });
  res.json(product);
}

// DELETE /api/products/:id – đã có trong đơn hàng
// → khóa ngoại chặn (P2003) → 409
export async function deleteProduct(req, res) {
  await prisma.product.delete({ where: { id: req.id } });
  res.status(204).end();
}

// POST /api/products/:id/image – multer đã lưu file vào uploads/
// req.file = { filename, size, mimetype, path … }
export async function uploadImage(req, res) {
  if (!req.file) throw new AppError(400, "Chưa chọn ảnh (ô image)");
  const old = await prisma.product.findUnique({
    where: { id: req.id },
    select: { image: true },
  });
  if (!old) {
    await fs.rm(req.file.path); // không có sản phẩm → bỏ file vừa lưu
    return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  }
  const product = await prisma.product.update({
    where: { id: req.id },
    data: { image: `/uploads/${req.file.filename}` }, // CSDL lưu ĐƯỜNG DẪN
    select: SELECT,
  });
  // ảnh cũ cũng do server lưu → xóa (ảnh /img/… của client thì giữ)
  if (old.image.startsWith("/uploads/")) {
    await fs.rm("." + old.image, { force: true });
  }
  res.json(product);
}
