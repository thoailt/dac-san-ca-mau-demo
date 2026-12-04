// 450000 → "450.000 đ"
export function formatPrice(n) {
  return n.toLocaleString("vi-VN") + " đ";
}

// Buổi 10: ảnh tải lên nằm ở SERVER (/uploads/…) → ghép địa chỉ server;
// ảnh /img/… có sẵn trong client/public
export function imageUrl(src) {
  if (!src) return "/img/no-image.svg";
  if (src.startsWith("/uploads/")) return import.meta.env.VITE_API_URL + src;
  return src;
}
