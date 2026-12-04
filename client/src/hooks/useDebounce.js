import { useEffect, useState } from "react";

// Trả về value nhưng CHẬM delay ms: gõ liên tục thì giá trị chưa đổi,
// ngừng gõ đủ delay ms mới đổi → chỉ gọi API 1 lần
export function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id); // gõ tiếp trước khi hết giờ → hủy hẹn cũ
  }, [value, delay]);
  return debounced;
}
