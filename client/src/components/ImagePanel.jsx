import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../api.js";
import { imageUrl } from "../utils.js";

const MAX = 2 * 1024 * 1024; // 2 MB – khớp với limits của multer ở server

// Chọn ảnh → xem trước ngay (CHƯA gửi) → bấm Lưu ảnh mới tải lên server
function ImagePanel({ product, onClose }) {
  const queryClient = useQueryClient();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);

  function choose(e) {
    const f = e.target.files[0] ?? null;
    if (preview) URL.revokeObjectURL(preview); // bỏ URL tạm của ảnh trước
    setFile(f);
    // URL tạm trỏ tới file TRÊN MÁY người dùng – xem trước không cần server
    setPreview(f ? URL.createObjectURL(f) : null);
  }

  const upload = useMutation({
    mutationFn: () => {
      const form = new FormData();
      form.append("image", file); // tên ô khớp upload.single("image")
      const path = `/api/products/${product.id}/image`;
      return api(path, { method: "POST", body: form });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      onClose();
    },
  });

  const tooBig = file && file.size > MAX;
  return (
    <div className="mt-3 rounded-xl bg-white p-4 shadow">
      <h2 className="font-bold">Ảnh: {product.name}</h2>
      <div className="mt-2 flex gap-4 text-center text-xs text-slate-500">
        <figure>
          <img
            src={imageUrl(product.image)}
            alt=""
            className="h-24 w-32 rounded object-cover"
          />
          <figcaption>Hiện tại</figcaption>
        </figure>
        <figure>
          <img
            src={preview ?? "/img/no-image.svg"}
            alt=""
            className="h-24 w-32 rounded object-cover"
          />
          <figcaption>Ảnh mới (xem trước)</figcaption>
        </figure>
      </div>
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={choose}
        className="mt-3 block text-sm"
      />
      {file && (
        <p
          className={`mt-1 text-sm ${tooBig ? "text-red-600" : "text-slate-600"}`}
        >
          {file.name} · {Math.round(file.size / 1024)} KB
          {tooBig && " – lớn hơn 2 MB, server sẽ từ chối"}
        </p>
      )}
      {upload.isError && (
        <p className="mt-2 rounded bg-red-50 p-2 text-sm text-red-700">
          {upload.error.message}
        </p>
      )}
      <div className="mt-3 flex gap-2">
        <button
          onClick={() => upload.mutate()}
          disabled={!file || tooBig || upload.isPending}
          className="rounded bg-teal-600 px-4 py-1 text-white disabled:opacity-40"
        >
          {upload.isPending ? "Đang tải lên…" : "Lưu ảnh"}
        </button>
        <button onClick={onClose} className="rounded border px-4 py-1">
          Hủy
        </button>
      </div>
    </div>
  );
}

export default ImagePanel;
