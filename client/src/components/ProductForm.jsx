// Form thêm sản phẩm (Buổi 09)
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../api.js";
import { productSchema } from "../schemas/product.schema.js";

const EMPTY = { name: "", price: "", stock: "", unit: "", categoryId: "" };
const toNumber = (v) => (v === "" ? undefined : Number(v)); // ô trống → không gửi

// lỗi Zod → { tên-trường: câu-báo-lỗi } (giống hệt dạng server trả về)
function toErrors(zodError) {
  const errors = {};
  for (const issue of zodError.issues)
    errors[issue.path.join(".")] ??= issue.message;
  return errors;
}

function ProductForm() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: () => api("/api/categories"),
  });

  const create = useMutation({
    mutationFn: (body) => api("/api/products", { method: "POST", body }),
    onSuccess: () => {
      setForm(EMPTY);
      queryClient.invalidateQueries({ queryKey: ["products"] }); // bảng tự tải lại
      queryClient.invalidateQueries({ queryKey: ["categories"] }); // số sản phẩm mỗi danh mục đổi
    },
    onError: (err) => setErrors(err.errors), // 400 từ server: lỗi từng trường
  });

  function handleSubmit(e) {
    e.preventDefault();
    const body = {
      name: form.name,
      price: toNumber(form.price),
      stock: toNumber(form.stock),
      unit: form.unit,
      categoryId: toNumber(form.categoryId),
    };
    const result = productSchema.safeParse(body); // kiểm tra TRƯỚC, cùng luật với server
    if (!result.success) return setErrors(toErrors(result.error));
    setErrors({});
    create.mutate(result.data);
  }

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const input = (name, label, props = {}) => (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <input
        name={name}
        value={form[name]}
        onChange={change}
        {...props}
        className={`w-full rounded border p-2 ${errors[name] ? "border-red-500" : ""}`}
      />
      {errors[name] && (
        <span className="text-sm text-red-600">{errors[name]}</span>
      )}
    </label>
  );

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-xl bg-white p-4 shadow"
    >
      <h2 className="text-lg font-bold">Thêm sản phẩm</h2>
      {input("name", "Tên sản phẩm")}
      <div className="grid grid-cols-2 gap-2">
        {input("price", "Giá (đ)", { inputMode: "numeric" })}
        {input("stock", "Tồn kho", { inputMode: "numeric" })}
      </div>
      {input("unit", "Đơn vị (hộp, kg…)")}
      <label className="block">
        <span className="text-sm font-medium">Danh mục</span>
        <select
          name="categoryId"
          value={form.categoryId}
          onChange={change}
          className={`w-full rounded border p-2 ${errors.categoryId ? "border-red-500" : ""}`}
        >
          <option value="">-- Chọn danh mục --</option>
          {categories.data?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        {errors.categoryId && (
          <span className="text-sm text-red-600">{errors.categoryId}</span>
        )}
      </label>
      <button
        disabled={create.isPending}
        className="w-full rounded bg-teal-600 py-2 font-semibold text-white disabled:opacity-50"
      >
        {create.isPending ? "Đang lưu…" : "Thêm sản phẩm"}
      </button>
      {create.isSuccess && (
        <p className="text-sm text-green-700">Đã thêm "{create.data.name}"</p>
      )}
      {create.isError && !Object.keys(create.error.errors).length && (
        <p className="text-sm text-red-600">{create.error.message}</p>
      )}
    </form>
  );
}

export default ProductForm;
