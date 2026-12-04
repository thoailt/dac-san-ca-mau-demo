// Trang chủ: tìm gõ-là-lọc (debounce) + phân trang số, lưu trên URL (Buổi 10)
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { api } from "../api.js";
import { useDebounce } from "../hooks/useDebounce.js";
import ProductCard from "../components/ProductCard.jsx";
import SkeletonCard from "../components/SkeletonCard.jsx";
import ErrorBox from "../components/ErrorBox.jsx";
import Pagination from "../components/Pagination.jsx";

const LIMIT = 6;

function Home() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const page = Number(params.get("page") ?? 1);
  const [text, setText] = useState(q);
  const keyword = useDebounce(text.trim(), 400);

  useEffect(() => {
    if (keyword === q) return;
    setParams(keyword ? { q: keyword } : {}, { replace: true }); // về trang 1
  }, [keyword, q, setParams]);

  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ["products", { q, page }],
    queryFn: () => {
      const search = new URLSearchParams({ limit: LIMIT, page });
      if (q) search.set("q", q);
      return api(`/api/products?${search}`);
    },
    placeholderData: keepPreviousData,
  });

  function goPage(p) {
    const next = new URLSearchParams(params);
    next.set("page", p);
    setParams(next);
  }

  return (
    <div>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Tìm sản phẩm hoặc danh mục…"
        className="mb-4 w-full rounded-lg border bg-white p-2"
      />
      {isError ? (
        <ErrorBox error={error} onRetry={refetch} />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {isPending
            ? Array.from({ length: LIMIT }, (_, i) => <SkeletonCard key={i} />)
            : data.data.map((p) => (
                <Link key={p.id} to={`/san-pham/${p.id}`}>
                  <ProductCard product={p} />
                </Link>
              ))}
        </div>
      )}
      {data && data.data.length === 0 && (
        <p className="text-slate-500">Không có sản phẩm phù hợp.</p>
      )}
      {data && (
        <Pagination
          page={data.page}
          totalPages={data.totalPages}
          onChange={goPage}
        />
      )}
    </div>
  );
}

export default Home;
