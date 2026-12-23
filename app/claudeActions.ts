"use server";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { revokeClaudeToken } from "@/lib/claudeTokens";

export async function revokeClaude(form: FormData) {
  const u = await requireUser({ onboarded: false, placed: false });
  revokeClaudeToken(u.id, Number(form.get("id")));
  revalidatePath("/settings");
}
