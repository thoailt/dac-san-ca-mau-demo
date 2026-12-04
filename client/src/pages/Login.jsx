import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useMutation } from "@tanstack/react-query";
import { api } from "../api.js";
import { useAuth } from "../auth/AuthContext.jsx";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });

  const mutation = useMutation({
    mutationFn: (body) => api("/api/auth/login", { method: "POST", body }),
    onSuccess: (data) => {
      login(data); // lưu { user, token }
      // về trang đang muốn vào (ProtectedRoute gửi kèm) hoặc trang chủ
      navigate(location.state?.from ?? "/", { replace: true });
    },
  });

  function handleSubmit(e) {
    e.preventDefault();
    mutation.mutate(form);
  }

  const errors = mutation.error?.errors ?? {};
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-sm space-y-3 rounded-xl bg-white p-6 shadow"
    >
      <h1 className="text-xl font-bold">Đăng nhập</h1>
      {location.state?.from && (
        <p className="rounded bg-sky-50 p-2 text-sm text-sky-800">
          Đăng nhập để tiếp tục.
        </p>
      )}
      <label className="block">
        <span className="text-sm">Email</span>
        <input
          name="email"
          value={form.email}
          onChange={change}
          className="w-full rounded border p-2"
        />
        {errors.email && (
          <span className="text-sm text-red-600">{errors.email}</span>
        )}
      </label>
      <label className="block">
        <span className="text-sm">Mật khẩu</span>
        <input
          name="password"
          type="password"
          value={form.password}
          onChange={change}
          className="w-full rounded border p-2"
        />
        {errors.password && (
          <span className="text-sm text-red-600">{errors.password}</span>
        )}
      </label>
      {mutation.isError && !Object.keys(errors).length && (
        <p className="rounded bg-red-50 p-2 text-sm text-red-700">
          {mutation.error.message}
        </p>
      )}
      <button
        disabled={mutation.isPending}
        className="w-full rounded bg-teal-600 py-2 font-semibold text-white disabled:opacity-50"
      >
        {mutation.isPending ? "Đang đăng nhập…" : "Đăng nhập"}
      </button>
      <p className="text-sm">
        Chưa có tài khoản?{" "}
        <Link to="/dang-ky" className="text-teal-700 underline">
          Đăng ký
        </Link>
      </p>
      <p className="text-xs text-slate-500">
        Thử: admin@camau.vn / admin123 · an@gmail.com / 123456
      </p>
    </form>
  );
}

export default Login;
