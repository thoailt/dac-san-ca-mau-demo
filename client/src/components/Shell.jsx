// Khung chung: menu + giỏ hàng (giữ trong bộ nhớ) + chatbot (bản deploy)
import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router";
import { useAuth } from "../auth/AuthContext.jsx";
import ChatBox from "./ChatBox.jsx";

const nav = ({ isActive }) =>
  isActive ? "font-bold text-teal-700" : "text-slate-600";

function Shell() {
  const { user, logout } = useAuth();
  const [cart, setCart] = useState([]);
  const count = cart.reduce((sum, i) => sum + i.qty, 0);
  return (
    <div className="mx-auto max-w-4xl p-4 sm:p-6">
      <header className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Link to="/" className="text-2xl font-bold text-teal-700">
          Đặc sản Cà Mau
        </Link>
        <nav className="flex flex-1 gap-3 text-sm whitespace-nowrap">
          <NavLink to="/" end className={nav}>
            Sản phẩm
          </NavLink>
          {user && (
            <NavLink to="/don-hang" className={nav}>
              Đơn hàng của tôi
            </NavLink>
          )}
          {user?.role === "ADMIN" && (
            <NavLink to="/quan-tri" className={nav}>
              Quản trị
            </NavLink>
          )}
        </nav>
        {user ? (
          <div className="flex items-center gap-2 text-sm">
            <span>
              Xin chào, <b>{user.name}</b>
            </span>
            <button onClick={logout} className="rounded border px-2 py-1">
              Đăng xuất
            </button>
          </div>
        ) : (
          <Link to="/dang-nhap" className="text-sm text-teal-700 underline">
            Đăng nhập
          </Link>
        )}
        <Link
          to="/gio-hang"
          className="rounded-full bg-teal-600 px-4 py-1 text-white"
        >
          Giỏ hàng ({count})
        </Link>
      </header>
      <Outlet context={{ cart, setCart }} />
      <ChatBox />
    </div>
  );
}

export default Shell;
