// Hộp báo lỗi + nút "Thử lại" (gọi lại API bằng refetch của useQuery)
function ErrorBox({ error, onRetry }) {
  return (
    <div className="mt-2 rounded-lg bg-red-50 p-4 text-red-700">
      <p>Không tải được dữ liệu: {error.message}</p>
      <button
        onClick={() => onRetry()}
        className="mt-2 rounded bg-red-600 px-3 py-1 text-white"
      >
        Thử lại
      </button>
    </div>
  );
}

export default ErrorBox;
