// Chi tiết một đơn (chỉ chủ đơn hoặc ADMIN xem được)
import { useParams, Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api.js";
import { formatPrice } from "../utils.js";
import PayBox from "../components/PayBox.jsx";

function OrderDone() {
  const { code } = useParams();
  const {
    data: order,
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: ["order", code],
    queryFn: () => api(`/api/orders/${code}`),
  });
  if (isPending) return <p>Đang tải…</p>;
  if (isError) return <p className="text-red-600">{error.message}</p>;
  return (
    <div className="rounded-xl bg-white p-6 shadow">
      <h1 className="text-2xl font-bold text-green-700">
        Đơn hàng {order.code}
      </h1>
      <p className="mt-1">
        Mã đơn <b>{order.code}</b> · {order.customerName} · {order.phone} ·
        trạng thái {order.status}
      </p>
      <ul className="mt-3 space-y-1">
        {order.items.map((i) => (
          <li key={i.product.name}>
            {i.product.name} × {i.qty} = {formatPrice(i.price * i.qty)}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-lg font-bold">Tổng: {formatPrice(order.total)}</p>
      <PayBox order={order} />
      <Link to="/" className="mt-4 inline-block text-teal-700 underline">
        ← Tiếp tục mua
      </Link>
    </div>
  );
}

export default OrderDone;
