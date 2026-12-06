"use client";
import { useState } from "react";
import Speaking from "./Speaking";
import SpeakingAnswer from "./SpeakingAnswer";

export default function SpeakingTabs({ sentences, questions, defaultTab }: { sentences: string[]; questions: string[]; defaultTab: "read" | "answer" }) {
  const [tab, setTab] = useState(defaultTab);
  return (
    <div>
      <div className="chips" role="tablist" style={{ marginBottom: 14 }}>
        <button role="tab" aria-selected={tab === "read"} className={`chip ${tab === "read" ? "" : "grey"}`} style={{ border: 0, cursor: "pointer" }} onClick={() => setTab("read")}>Đọc theo câu mẫu</button>
        <button role="tab" aria-selected={tab === "answer"} className={`chip ${tab === "answer" ? "" : "grey"}`} style={{ border: 0, cursor: "pointer" }} onClick={() => setTab("answer")}>Trả lời câu hỏi (IELTS Part 1)</button>
      </div>
      {tab === "read" ? <Speaking sentences={sentences} /> : <SpeakingAnswer questions={questions} />}
    </div>
  );
}
