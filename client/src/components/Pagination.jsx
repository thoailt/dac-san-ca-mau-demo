// Các số trang cần hiện: trang đầu, trang cuối, trang hiện tại ± 1
// ví dụ (5, 9) → [1, "…", 4, 5, 6, "…", 9]
export function pageList(current, total) {
  const keep = [1, current - 1, current, current + 1, total];
  const pages = [...new Set(keep)]
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);
  const out = [];
  pages.forEach((p, i) => {
    if (i > 0 && p - pages[i - 1] > 1) out.push("…");
    out.push(p);
  });
  return out;
}

function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null; // 1 trang thì không cần
  const btn = "min-w-9 rounded border px-2 py-1 disabled:opacity-40";
  return (
    <nav className="mt-4 flex items-center gap-1">
      <button
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className={btn}
      >
        ‹
      </button>
      {pageList(page, totalPages).map((p, i) =>
        p === "…" ? (
          <span key={`e${i}`} className="px-1 text-slate-400">
            …
          </span>
        ) : (
          <button
            key={p}
            onClick={() => onChange(p)}
            className={
              p === page ? `${btn} border-teal-600 bg-teal-600 text-white` : btn
            }
          >
            {p}
          </button>
        ),
      )}
      <button
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        className={btn}
      >
        ›
      </button>
    </nav>
  );
}

export default Pagination;
