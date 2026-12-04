// Buổi 11 – Chatbot tư vấn bằng AI (cộng điểm). Gọi Claude API từ SERVER.
// Khóa ANTHROPIC_API_KEY chỉ nằm trong biến môi trường của server – trình duyệt không thấy.
import Anthropic from "@anthropic-ai/sdk";
import { prisma } from "../db.js";
import { AppError } from "../services/order.service.js";

// new Anthropic() tự đọc process.env.ANTHROPIC_API_KEY
const client = process.env.ANTHROPIC_API_KEY ? new Anthropic() : null;

// Dữ liệu CỦA WEB đưa vào lời dặn (system) → AI chỉ tư vấn trên hàng thật đang bán
async function productList() {
  const products = await prisma.product.findMany({
    include: { category: true },
    orderBy: { id: "asc" },
  });
  return products
    .map((p) => {
      const price = p.price.toLocaleString("vi-VN");
      return `- ${p.name} (${p.category.name}): ${price} đ/${p.unit}, còn ${p.stock}`;
    })
    .join("\n");
}

// POST /api/chat  { messages: [{ role: "user" | "assistant", content }] }
export async function chat(req, res) {
  if (!client)
    throw new AppError(503, "Chưa cấu hình AI (ANTHROPIC_API_KEY)");
  const system = `Bạn là nhân viên tư vấn của cửa hàng "Đặc sản Cà Mau".
Trả lời bằng tiếng Việt, thân thiện, tối đa 4 câu, không dùng markdown.
Chỉ tư vấn dựa trên danh sách sản phẩm bên dưới; không bịa sản phẩm, giá hay khuyến mãi.
Câu hỏi không liên quan đến cửa hàng thì từ chối lịch sự.

Sản phẩm đang bán:
${await productList()}`;
  try {
    const response = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 2000,
      output_config: { effort: "low" }, // câu trả lời ngắn → nghĩ ít, nhanh, rẻ
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default", // bị từ chối vì chính sách → tự thử model dự phòng
      system,
      messages: req.data.messages,
    });
    if (response.stop_reason === "refusal") {
      return res.json({
        reply: "Xin lỗi, mình không trả lời được câu này.",
      });
    }
    const reply = response.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("");
    res.json({ reply });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) {
      throw new AppError(429, "AI đang quá tải, thử lại sau ít phút");
    }
    if (err instanceof Anthropic.APIError) {
      console.error("Lỗi Claude API:", err.status, err.message);
      throw new AppError(502, "Dịch vụ AI đang lỗi, thử lại sau");
    }
    throw err;
  }
}
