// Khung xám nhấp nháy trong lúc chờ dữ liệu (animate-pulse của Tailwind)
function SkeletonCard() {
  return (
    <div className="animate-pulse overflow-hidden rounded-xl bg-white shadow">
      <div className="h-32 bg-slate-200" />
      <div className="space-y-2 p-3">
        <div className="h-3 w-1/3 rounded bg-slate-200" />
        <div className="h-4 w-2/3 rounded bg-slate-200" />
        <div className="h-4 w-1/2 rounded bg-slate-200" />
      </div>
    </div>
  );
}

export default SkeletonCard;
