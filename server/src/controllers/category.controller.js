import { prisma } from "../db.js";

// GET /api/categories → [{ id, name, productCount }]
export async function getCategories(req, res) {
  const categories = await prisma.category.findMany({
    orderBy: { id: "asc" },
    include: { _count: { select: { products: true } } },
  });
  res.json(
    categories.map((c) => ({
      id: c.id,
      name: c.name,
      productCount: c._count.products,
    })),
  );
}

// GET /api/categories/:id/products
export async function getCategoryProducts(req, res) {
  const category = await prisma.category.findUnique({
    where: { id: req.id },
    include: {
      products: {
        orderBy: { price: "asc" },
        select: { id: true, name: true, price: true, stock: true },
      },
    },
  });
  if (!category)
    return res.status(404).json({ message: "Không tìm thấy danh mục" });
  res.json(category);
}

// POST /api/categories – tên đã qua Zod (categorySchema); trùng tên → @unique chặn (P2002) → 409
export async function createCategory(req, res) {
  const category = await prisma.category.create({ data: req.data });
  res.status(201).json(category);
}

// DELETE /api/categories/:id – còn sản phẩm thì không cho xóa, báo rõ lý do
export async function deleteCategory(req, res) {
  const category = await prisma.category.findUnique({
    where: { id: req.id },
    include: { _count: { select: { products: true } } },
  });
  if (!category)
    return res.status(404).json({ message: "Không tìm thấy danh mục" });
  if (category._count.products > 0) {
    const message = `Danh mục "${category.name}" còn ${category._count.products} sản phẩm`;
    return res.status(409).json({ message });
  }
  await prisma.category.delete({ where: { id: req.id } });
  res.status(204).end();
}
