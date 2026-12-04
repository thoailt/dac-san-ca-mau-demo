// Đơn hàng của tôi (GET /api/orders/mine)
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api.js";
import { formatPrice } from "../utils.js";

const STATUS = {
  PENDING: "Chờ xử lý",
  SHIPPING: "Đang giao",
  DONE: "Đã giao",
  CANCELLED: "Đã hủy",
};

function MyOrders() {
  const { data, isPending, isError, error } = useQuery({
    queryKey: ["orders", "mine"],
    queryFn: () => api("/api/orders/mine"),
  });
  if (isPending) return <p>Đang tải…</p>;
  if (isError) return <p className="text-red-600">{error.message}</p>;
  return (
    <div>
      <h1 className="text-xl font-bold">Đơn hàng của tôi ({data.length})</h1>
      {data.length === 0 && (
        <p className="mt-2 text-slate-500">Bạn chưa có đơn hàng nào.</p>
      )}
      <ul className="mt-3 space-y-2">
        {data.map((o) => (
          <li
            key={o.code}
            className="flex items-center gap-4 rounded-lg bg-white p-3 shadow"
          >
            <Link
              to={`/don-hang/${o.code}`}
              className="font-bold text-teal-700 underline"
            >
              {o.code}
            </Link>
            <span className="text-sm text-slate-500">
              {new Date(o.createdAt).toLocaleString("vi-VN")}
            </span>
            <span className="flex-1 text-sm">
              {o.items.map((i) => `${i.product.name} × ${i.qty}`).join(", ")}
            </span>
            <span className="font-semibold">{formatPrice(o.total)}</span>
            <span className="rounded bg-slate-100 px-2 py-0.5 text-xs">
              {STATUS[o.status]}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default MyOrders;
