import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "./AuthContext.jsx";

// Bọc các route cần đăng nhập. roles={["ADMIN"]}: chỉ ADMIN được vào
export function ProtectedRoute({ roles }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) {
    // chưa đăng nhập → sang trang đăng nhập, NHỚ trang đang muốn vào
    return (
      <Navigate to="/dang-nhap" replace state={{ from: location.pathname }} />
    );
  }
  if (roles && !roles.includes(user.role)) {
    return (
      <p className="rounded-lg bg-amber-50 p-4 text-amber-800">
        Bạn không có quyền vào trang này (cần quyền {roles.join(", ")}).
      </p>
    );
  }
  return <Outlet />; // đủ điều kiện → hiện trang con
}
