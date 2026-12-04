// Gọi API của server. Địa chỉ lấy từ file .env (VITE_API_URL)
export const API_URL = import.meta.env.VITE_API_URL;

// Buổi 09: token lưu trong localStorage (AuthContext ghi vào lúc đăng nhập)
export function getToken() {
  return JSON.parse(localStorage.getItem("auth") ?? "null")?.token;
}

// fetch + gửi kèm token + đọc JSON + NÉM lỗi khi mã trạng thái không phải 2xx
export async function api(path, { method = "GET", body } = {}) {
  const token = getToken();
  const headers = {};
  // Buổi 10: gửi FILE (FormData) → KHÔNG đặt Content-Type, trình duyệt tự đặt
  const isForm = body instanceof FormData;
  if (body && !isForm) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`; // "vé" đi kèm MỌI yêu cầu
  const res = await fetch(API_URL + path, {
    method,
    headers,
    body: isForm ? body : body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return null; // xóa thành công: không có nội dung
  const data = await res.json();
  if (!res.ok) {
    if (res.status === 401 && token) {
      // token hết hạn / không hợp lệ → báo cho AuthContext đăng xuất
      localStorage.removeItem("auth");
      window.dispatchEvent(new Event("logout"));
    }
    const error = new Error(data.message ?? `Lỗi ${res.status}`);
    error.status = res.status;
    error.errors = data.errors ?? {}; // lỗi từng trường (400 do Zod ở server)
    throw error;
  }
  return data;
}
