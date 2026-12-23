"use client";
import { useMemo, useRef, useState } from "react";
import { buildGradingPrompt, type GradingRequest } from "@/lib/claudePrompt";

/** Nút sao chép đề, bài làm và tiêu chí để người học tự chấm bằng Claude của mình. App không gọi API ở đây. */
export default function CopyForClaude({ compact = false, ...req }: GradingRequest & { compact?: boolean }) {
  const { kind, task, text, minWords, part, seconds } = req;
  const prompt = useMemo(() => buildGradingPrompt({ kind, task, text, minWords, part, seconds }), [kind, task, text, minWords, part, seconds]);
  // Nhớ kèm nội dung đã chép: nộp bài mới thì nút trở về ban đầu, tránh dán nhầm bài cũ.
  const [last, setLast] = useState<{ prompt: string; how: "copied" | "manual" } | null>(null);
  const state = last?.prompt === prompt ? last.how : "idle";
  const box = useRef<HTMLTextAreaElement>(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setLast({ prompt, how: "copied" });
    } catch {
      // Trang http hoặc trình duyệt trong app khác có thể chặn bộ nhớ tạm: hiện sẵn nội dung để tự chép.
      setLast({ prompt, how: "manual" });
      setTimeout(() => box.current?.select(), 0);
    }
  };

  return (
    <div className={compact ? undefined : "card"} style={compact ? { marginTop: 10 } : undefined}>
      {!compact && (
        <>
          <h3>Muốn nhận xét kỹ hơn?</h3>
          <p className="small muted">Nhờ Claude của bạn chấm, dùng được cả tài khoản miễn phí. App soạn sẵn đề, bài làm và tiêu chí chấm, bạn chỉ cần dán.</p>
        </>
      )}
      <button type="button" className={`btn ghost block${compact ? " sm" : ""}`} onClick={copy}>
        {state === "copied" ? "✓ Đã sao chép" : "Chấm bằng Claude của bạn"}
      </button>
      <div aria-live="polite">
        {state === "copied" && (
          <p className="small" style={{ margin: "10px 0 0" }}>
            Mở <a href="https://claude.ai/new" target="_blank" rel="noopener noreferrer">claude.ai</a>, dán vào ô chat rồi gửi. Band Claude cho ở đó không lưu vào app.
          </p>
        )}
        {state === "manual" && (
          <>
            <p className="small" style={{ margin: "10px 0 6px" }}>
              Trình duyệt không cho sao chép tự động. Chép hết nội dung dưới đây rồi dán vào <a href="https://claude.ai/new" target="_blank" rel="noopener noreferrer">claude.ai</a>.
            </p>
            <textarea ref={box} readOnly aria-label="Nội dung để dán vào Claude" value={prompt} onFocus={(e) => e.currentTarget.select()} style={{ minHeight: 140, fontSize: 13 }} />
          </>
        )}
      </div>
    </div>
  );
}
