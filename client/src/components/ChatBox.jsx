// Buổi 11 – Khung chat tư vấn (gọi POST /api/chat của server, KHÔNG gọi thẳng AI)
import { useState } from "react";
import { Link } from "react-router";
import { useMutation } from "@tanstack/react-query";
import { api } from "../api.js";
import { useAuth } from "../auth/AuthContext.jsx";

function ChatBox() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]); // [{ role, content }]
  const [text, setText] = useState("");

  const send = useMutation({
    mutationFn: (history) =>
      api("/api/chat", { method: "POST", body: { messages: history } }),
    onSuccess: (data) =>
      setMessages((m) => [...m, { role: "assistant", content: data.reply }]),
  });

  function submit(e) {
    e.preventDefault();
    const content = text.trim();
    if (!content || send.isPending) return;
    const next = [...messages, { role: "user", content }];
    setMessages(next);
    setText("");
    // chỉ gửi 9 tin gần nhất, bắt đầu bằng tin của người dùng
    let recent = next.slice(-9);
    while (recent[0].role !== "user") recent = recent.slice(1);
    send.mutate(recent);
  }

  if (!open)
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed right-4 bottom-4 rounded-full bg-teal-600 px-5 py-3 text-white shadow-lg"
      >
        💬 Tư vấn
      </button>
    );
  return (
    <div className="fixed right-4 bottom-4 flex h-[28rem] w-80 flex-col rounded-xl bg-white shadow-2xl">
      <div className="flex items-center rounded-t-xl bg-teal-600 px-4 py-2 text-white">
        <b className="flex-1">Tư vấn đặc sản</b>
        <button onClick={() => setOpen(false)}>✕</button>
      </div>
      {!user ? (
        <p className="p-4 text-sm">
          Hãy{" "}
          <Link to="/dang-nhap" className="text-teal-700 underline">
            đăng nhập
          </Link>{" "}
          để chat với nhân viên tư vấn.
        </p>
      ) : (
        <>
          <div className="flex-1 space-y-2 overflow-y-auto p-3 text-sm">
            {messages.length === 0 && (
              <p className="text-slate-500">
                Hỏi mình về sản phẩm, giá, món nào hợp làm quà…
              </p>
            )}
            {messages.map((m, i) => (
              <p
                key={i}
                className={
                  m.role === "user"
                    ? "ml-8 rounded-lg bg-teal-50 p-2"
                    : "mr-8 rounded-lg bg-slate-100 p-2"
                }
              >
                {m.content}
              </p>
            ))}
            {send.isPending && <p className="text-slate-400">Đang trả lời…</p>}
            {send.isError && (
              <p className="text-red-600">{send.error.message}</p>
            )}
          </div>
          <form onSubmit={submit} className="flex gap-2 border-t p-2">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={500}
              placeholder="Nhập câu hỏi…"
              className="flex-1 rounded border p-1 text-sm"
            />
            <button className="rounded bg-teal-600 px-3 text-sm text-white">
              Gửi
            </button>
          </form>
        </>
      )}
    </div>
  );
}

export default ChatBox;
