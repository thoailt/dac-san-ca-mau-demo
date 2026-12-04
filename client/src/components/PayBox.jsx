// Buổi 11 – Thanh toán MoMo (môi trường test) cho một đơn (cộng điểm)
import { useSearchParams } from "react-router";
import { useMutation } from "@tanstack/react-query";
import { api } from "../api.js";

function PayBox({ order }) {
  const [params] = useSearchParams();
  const result = params.get("thanh-toan"); // server momo-return gắn ?thanh-toan=ok|loi
  const pay = useMutation({
    mutationFn: () =>
      api("/api/payment/momo", { method: "POST", body: { code: order.code } }),
    // server trả link → chuyển hẳn sang trang của MoMo
    onSuccess: (data) => window.location.assign(data.url),
  });

  return (
    <div className="mt-4 border-t pt-4">
      {result === "ok" && order.paidAt && (
        <p className="mb-2 rounded bg-green-50 p-2 text-green-700">
          Thanh toán thành công. Cảm ơn bạn!
        </p>
      )}
      {result === "loi" && (
        <p className="mb-2 rounded bg-red-50 p-2 text-red-700">
          Thanh toán chưa thành công – bạn có thể thử lại.
        </p>
      )}
      {order.paidAt ? (
        <p className="font-semibold text-green-700">
          Đã thanh toán lúc {new Date(order.paidAt).toLocaleString("vi-VN")}
        </p>
      ) : order.status === "CANCELLED" ? null : (
        <button
          onClick={() => pay.mutate()}
          disabled={pay.isPending}
          className="rounded bg-pink-700 px-4 py-2 text-white disabled:opacity-50"
        >
          {pay.isPending ? "Đang tạo link…" : "Thanh toán qua MoMo"}
        </button>
      )}
      {pay.isError && <p className="mt-2 text-red-600">{pay.error.message}</p>}
    </div>
  );
}

export default PayBox;
