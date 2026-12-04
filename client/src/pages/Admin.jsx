// Quản trị: tìm (debounce) + phân trang số + đổi ảnh
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import { api } from "../api.js";
import { formatPrice, imageUrl } from "../utils.js";
import { useDebounce } from "../hooks/useDebounce.js";
import ErrorBox from "../components/ErrorBox.jsx";
import ImagePanel from "../components/ImagePanel.jsx";
import Pagination from "../components/Pagination.jsx";
import ProductForm from "../components/ProductForm.jsx";

const LIMIT = 5; // số dòng mỗi trang

function Admin() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(null);
  // từ khóa + trang nằm trên URL: /quan-tri?q=khô&page=2 → F5, Back vẫn đúng
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const page = Number(params.get("page") ?? 1);
  const [text, setText] = useState(q); // ô nhập: đổi NGAY khi gõ
  const keyword = useDebounce(text.trim(), 400); // từ khóa: đợi ngừng gõ

  // Ngừng gõ → ghi từ khóa lên URL, về trang 1.
  // replace: gõ chữ không tạo lịch sử (Back không lùi từng chữ)
  useEffect(() => {
    if (keyword === q) return;
    setParams(keyword ? { q: keyword } : {}, { replace: true });
  }, [keyword, q, setParams]);

  const products = useQuery({
    queryKey: ["products", "admin", { q, page }],
    queryFn: () => {
      const search = new URLSearchParams({
        sort: "newest",
        limit: LIMIT,
        page,
      });
      if (q) search.set("q", q);
      return api(`/api/products?${search}`);
    },
    placeholderData: keepPreviousData, // giữ bảng cũ trong lúc tải
  });

  // Đổi trang: CÓ lịch sử → Back quay về trang trước
  function goPage(p) {
    const next = new URLSearchParams(params);
    next.set("page", p);
    setParams(next);
  }

  const remove = useMutation({
    mutationFn: (id) => api(`/api/products/${id}`, { method: "DELETE" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["products"] }),
  });

  function handleDelete(p) {
    if (confirm(`Xóa "${p.name}"?`)) remove.mutate(p.id);
  }

  const info = products.data;
  return (
    <div className="grid grid-cols-[300px_1fr] gap-6">
      <ProductForm />
      <div>
        <h1 className="text-2xl font-bold text-teal-700">Quản trị sản phẩm</h1>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Tìm theo tên hoặc danh mục…"
          className="mt-3 w-full rounded border p-2"
        />
        <p className="mt-2 text-sm text-slate-600">
          {info &&
            `Tìm thấy ${info.total} · trang ${page}/${Math.max(info.totalPages, 1)}`}
          {products.isFetching && " · đang tải…"}
        </p>
        {editing && (
          <ImagePanel
            key={editing.id}
            product={editing}
            onClose={() => setEditing(null)}
          />
        )}
        {remove.isError && (
          <p className="mt-2 rounded bg-red-50 p-2 text-sm text-red-700">
            Không xóa được: {remove.error.message}
          </p>
        )}
        {products.isError && (
          <ErrorBox error={products.error} onRetry={products.refetch} />
        )}
        {info?.total === 0 && (
          <p className="mt-4">Không có sản phẩm phù hợp.</p>
        )}
        <table className="mt-2 w-full overflow-hidden rounded-xl bg-white text-sm shadow">
          <thead className="bg-slate-100 text-left">
            <tr>
              <th className="p-2">Ảnh</th>
              <th className="p-2">Tên</th>
              <th className="p-2">Danh mục</th>
              <th className="p-2 text-right">Giá</th>
              <th className="p-2" />
            </tr>
          </thead>
          <tbody>
            {info?.data.map((p) => (
              <tr key={p.id} className="border-t">
                <td className="p-2">
                  <img
                    src={imageUrl(p.image)}
                    alt=""
                    className="h-10 w-14 rounded object-cover"
                  />
                </td>
                <td className="p-2">{p.name}</td>
                <td className="p-2 text-slate-500">{p.category.name}</td>
                <td className="p-2 text-right">{formatPrice(p.price)}</td>
                <td className="p-2 text-right whitespace-nowrap">
                  <button
                    onClick={() => setEditing(p)}
                    className="rounded px-2 py-1 text-teal-700 hover:bg-teal-50"
                  >
                    Đổi ảnh
                  </button>
                  <button
                    onClick={() => handleDelete(p)}
                    disabled={remove.isPending && remove.variables === p.id}
                    className="rounded px-2 py-1 text-red-600 hover:bg-red-50 disabled:opacity-40"
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {info && (
          <Pagination
            page={page}
            totalPages={info.totalPages}
            onChange={goPage}
          />
        )}
      </div>
    </div>
  );
}

export default Admin;
