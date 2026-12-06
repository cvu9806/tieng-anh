import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Shell from "@/components/Shell";
import LessonClient from "@/components/LessonClient";
import { requireUser } from "@/lib/auth";
import { lessonById } from "@/content/lessons";
import { lessonStatuses } from "@/lib/learning";
import { submitLesson } from "@/app/actions";

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await requireUser();
  const lesson = lessonById(id);
  if (!lesson) notFound();
  if (lessonStatuses(u).get(id) === "locked") redirect("/path");
  return (
    <Shell nav={false}>
      <div className="topbar">
        <Link href="/path" className="back">✕ Thoát</Link>
        <span className="small muted">{lesson.unit}</span>
      </div>
      <LessonClient lesson={lesson} submit={submitLesson.bind(null, lesson.id)} />
    </Shell>
  );
}
