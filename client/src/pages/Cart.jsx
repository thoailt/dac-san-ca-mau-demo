// Giỏ hàng: phải đăng nhập mới đặt được
import { useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../api.js";
import { useAuth } from "../auth/AuthContext.jsx";
import { formatPrice } from "../utils.js";
import { orderSchema } from "../schemas/order.schema.js";

function Cart() {
  const { user } = useAuth();
  const { cart, setCart } = useOutletContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  // điền sẵn họ tên của tài khoản đang đăng nhập
  const [customer, setCustomer] = useState({
    name: user?.name ?? "",
    phone: "",
    address: "",
  });
  const [errors, setErrors] = useState({});
  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  const order = useMutation({
    mutationFn: (body) => api("/api/orders", { method: "POST", body }),
    onSuccess: (data) => {
      setCart([]);
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["product"] });
      queryClient.invalidateQueries({ queryKey: ["orders"] }); // danh sách đơn của tôi
      navigate(`/don-hang/${data.code}`);
    },
  });

  function handleSubmit(e) {
    e.preventDefault();
    const body = {
      customer,
      items: cart.map((i) => ({ productId: i.id, qty: i.qty })),
    };
    const result = orderSchema.safeParse(body);
    if (!result.success) {
      const errs = {};
      for (const issue of result.error.issues)
        errs[issue.path.join(".")] ??= issue.message;
      return setErrors(errs);
    }
    setErrors({});
    order.mutate(result.data);
  }

  const field = (name, label) => (
    <label className="block">
      <span className="text-sm">{label}</span>
      <input
        value={customer[name]}
        onChange={(e) => setCustomer({ ...customer, [name]: e.target.value })}
        className="w-full rounded border p-2"
      />
      {errors[`customer.${name}`] && (
        <span className="text-sm text-red-600">
          {errors[`customer.${name}`]}
        </span>
      )}
    </label>
  );

  return (
    <div className="grid grid-cols-2 gap-6">
      <div>
        <h1 className="text-xl font-bold">Giỏ hàng</h1>
        {cart.length === 0 && (
          <p className="mt-2 text-slate-500">Chưa có sản phẩm.</p>
        )}
        <ul className="mt-2 space-y-2">
          {cart.map((i) => (
            <li
              key={i.id}
              className="flex items-center gap-3 rounded bg-white p-2 shadow"
            >
              <img
                src={i.image}
                alt=""
                className="h-12 w-12 rounded object-cover"
              />
              <span className="flex-1">
                {i.name} × {i.qty}
              </span>
              <span>{formatPrice(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-right text-lg font-bold">
          Tổng: {formatPrice(total)}
        </p>
        {errors.items && <p className="text-sm text-red-600">{errors.items}</p>}
      </div>
      {user ? (
        <form
          onSubmit={handleSubmit}
          className="space-y-2 rounded-xl bg-white p-4 shadow"
        >
          <h2 className="font-bold">Thông tin giao hàng</h2>
          {field("name", "Họ tên")}
          {field("phone", "Số điện thoại")}
          {field("address", "Địa chỉ")}
          <button
            disabled={order.isPending}
            className="w-full rounded bg-teal-600 py-2 text-white disabled:opacity-50"
          >
            {order.isPending ? "Đang đặt…" : "Đặt hàng"}
          </button>
          {order.isError && (
            <p className="rounded bg-red-50 p-2 text-sm text-red-700">
              {order.error.message}
            </p>
          )}
        </form>
      ) : (
        <div className="rounded-xl bg-amber-50 p-4 text-amber-800">
          <p>Bạn cần đăng nhập để đặt hàng (giỏ hàng vẫn được giữ).</p>
          <Link
            to="/dang-nhap"
            state={{ from: "/gio-hang" }}
            className="mt-2 inline-block rounded bg-teal-600 px-4 py-1 text-white"
          >
            Đăng nhập
          </Link>
        </div>
      )}
    </div>
  );
}

export default Cart;
