import { createContext, useContext, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

const AuthContext = createContext(null);

// Đọc { token, user } đã lưu → F5 vẫn còn đăng nhập
function readAuth() {
  return JSON.parse(localStorage.getItem("auth") ?? "null");
}

// Bọc ngoài App (trong main.jsx) – mọi trang đọc được user, login, logout
export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readAuth);
  const queryClient = useQueryClient();

  // data = { user, token } do API /login hoặc /register trả về
  function login(data) {
    localStorage.setItem("auth", JSON.stringify(data));
    setAuth(data);
  }

  function logout() {
    localStorage.removeItem("auth");
    setAuth(null);
    queryClient.clear(); // xóa dữ liệu của người trước trong bộ nhớ đệm
  }

  // api() phát sự kiện "logout" khi server trả 401 (token hết hạn, bị sửa)
  useEffect(() => {
    const onLogout = () => setAuth(null);
    window.addEventListener("logout", onLogout);
    return () => window.removeEventListener("logout", onLogout);
  }, []);

  const user = auth?.user ?? null;
  return <AuthContext value={{ user, login, logout }}>{children}</AuthContext>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth() phải dùng bên trong <AuthProvider>");
  return ctx;
}
