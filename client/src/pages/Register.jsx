import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useMutation } from "@tanstack/react-query";
import { api } from "../api.js";
import { useAuth } from "../auth/AuthContext.jsx";

function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const mutation = useMutation({
    mutationFn: (body) => api("/api/auth/register", { method: "POST", body }),
    onSuccess: (data) => {
      login(data); // đăng ký xong là đăng nhập luôn
      navigate("/", { replace: true });
    },
  });

  function handleSubmit(e) {
    e.preventDefault();
    mutation.mutate(form);
  }

  const errors = mutation.error?.errors ?? {};
  const field = (name, label, type = "text") => (
    <label className="block">
      <span className="text-sm">{label}</span>
      <input
        name={name}
        type={type}
        value={form[name]}
        className="w-full rounded border p-2"
        onChange={(e) => setForm({ ...form, [name]: e.target.value })}
      />
      {errors[name] && (
        <span className="text-sm text-red-600">{errors[name]}</span>
      )}
    </label>
  );
  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-sm space-y-3 rounded-xl bg-white p-6 shadow"
    >
      <h1 className="text-xl font-bold">Đăng ký tài khoản</h1>
      {field("name", "Họ tên")}
      {field("email", "Email")}
      {field("password", "Mật khẩu (ít nhất 6 ký tự)", "password")}
      {mutation.isError && !Object.keys(errors).length && (
        <p className="rounded bg-red-50 p-2 text-sm text-red-700">
          {mutation.error.message}
        </p>
      )}
      <button
        disabled={mutation.isPending}
        className="w-full rounded bg-teal-600 py-2 font-semibold text-white disabled:opacity-50"
      >
        {mutation.isPending ? "Đang tạo…" : "Đăng ký"}
      </button>
      <p className="text-sm">
        Đã có tài khoản?{" "}
        <Link to="/dang-nhap" className="text-teal-700 underline">
          Đăng nhập
        </Link>
      </p>
    </form>
  );
}

export default Register;
