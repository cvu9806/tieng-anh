"use client";
import { useState } from "react";
import Speaking from "./Speaking";
import SpeakingAnswer from "./SpeakingAnswer";
import type { SpeakingQuestion } from "@/content/practice";
import type { AiStatus } from "@/lib/aiConfig";

export default function SpeakingTabs({ sentences, questions, ai, defaultTab, defaultPart }: { sentences: string[]; questions: SpeakingQuestion[]; ai: AiStatus; defaultTab: "read" | "answer"; defaultPart: 1 | 2 | 3 }) {
  const [tab, setTab] = useState(defaultTab);
  return (
    <div>
      <div className="chips" role="tablist" style={{ marginBottom: 14 }}>
        <button role="tab" aria-selected={tab === "read"} className={`chip ${tab === "read" ? "" : "grey"}`} style={{ border: 0, cursor: "pointer" }} onClick={() => setTab("read")}>Đọc theo câu mẫu</button>
        <button role="tab" aria-selected={tab === "answer"} className={`chip ${tab === "answer" ? "" : "grey"}`} style={{ border: 0, cursor: "pointer" }} onClick={() => setTab("answer")}>Trả lời câu hỏi IELTS</button>
      </div>
      {tab === "read" ? <Speaking sentences={sentences} /> : <SpeakingAnswer questions={questions} ai={ai} defaultPart={defaultPart} />}
    </div>
  );
}
