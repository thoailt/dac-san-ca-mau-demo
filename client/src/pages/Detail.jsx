// Chi tiết sản phẩm + thêm vào giỏ
import { useState } from "react";
import { useParams, useNavigate, useOutletContext } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api.js";
import { formatPrice } from "../utils.js";

function Detail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { cart, setCart } = useOutletContext();
  const [qty, setQty] = useState(1);
  const {
    data: p,
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: ["product", id],
    queryFn: () => api(`/api/products/${id}`),
  });

  if (isPending) return <p>Đang tải…</p>;
  if (isError)
    return (
      <p className="text-red-600">
        Lỗi {error.status}: {error.message}
      </p>
    );

  function addToCart() {
    const found = cart.find((i) => i.id === p.id);
    setCart(
      found
        ? cart.map((i) => (i.id === p.id ? { ...i, qty: i.qty + qty } : i))
        : [
            ...cart,
            { id: p.id, name: p.name, price: p.price, image: p.image, qty },
          ],
    );
    navigate("/gio-hang");
  }

  return (
    <div className="flex gap-6 rounded-xl bg-white p-4 shadow">
      <img
        src={p.image}
        alt={p.name}
        className="h-56 w-56 rounded-lg object-cover"
      />
      <div className="space-y-2">
        <p className="text-sm text-slate-500">{p.category.name}</p>
        <h1 className="text-2xl font-bold">{p.name}</h1>
        <p className="text-xl font-bold text-teal-700">
          {formatPrice(p.price)} / {p.unit}
        </p>
        <p className={p.stock > 0 ? "text-slate-600" : "text-red-600"}>
          {p.stock > 0 ? `Còn ${p.stock} sản phẩm` : "Hết hàng"}
        </p>
        <div className="flex gap-2">
          <input
            type="number"
            min="1"
            value={qty}
            onChange={(e) => setQty(Number(e.target.value))}
            className="w-20 rounded border p-2"
          />
          <button
            onClick={addToCart}
            disabled={p.stock === 0}
            className="rounded bg-teal-600 px-4 py-2 text-white disabled:opacity-40"
          >
            Thêm vào giỏ
          </button>
        </div>
      </div>
    </div>
  );
}

export default Detail;
