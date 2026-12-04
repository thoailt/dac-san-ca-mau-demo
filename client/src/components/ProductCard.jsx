import { formatPrice, imageUrl } from "../utils.js";

// Thẻ sản phẩm dùng chung (ảnh: client/public/img hoặc server/uploads)
function ProductCard({ product }) {
  const soldOut = product.stock === 0;
  return (
    <div className="overflow-hidden rounded-xl bg-white shadow">
      <div className="relative">
        <img
          src={imageUrl(product.image)}
          alt={product.name}
          className="h-32 w-full object-cover"
        />
        {soldOut && (
          <span className="absolute top-2 left-2 rounded bg-red-600 px-2 py-0.5 text-xs text-white">
            Hết hàng
          </span>
        )}
      </div>
      <div className="p-3">
        <p className="text-xs text-slate-500">{product.category.name}</p>
        <p className="font-semibold">{product.name}</p>
        <p className="font-bold text-teal-700">{formatPrice(product.price)}</p>
      </div>
    </div>
  );
}

export default ProductCard;
