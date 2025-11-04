"use server";

import "server-only";

import { cookies, headers } from "next/headers";

import dayjs from "dayjs";

import { supabase } from "@/lib/supabaseClient";

export async function getClientIP(): Promise<string> {
  const h = await headers();
  return (
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "unknown"
  );
}

export async function getEmailFromCookie(): Promise<string | undefined> {
  try {
    return (await cookies()).get("nb_email")?.value;
  } catch {
    return undefined;
  }
}

export async function isPro(email?: string): Promise<boolean> {
  if (!email || !supabase) return false;
  try {
    const { data } = await supabase
      .from("profiles")
      .select("plan")
      .eq("email", email)
      .maybeSingle();
    return (data?.plan ?? "free") === "pro";
  } catch {
    return false;
  }
}

export async function checkQuota(params: { email?: string; ip?: string }) {
  const start = dayjs().startOf("day").toISOString();
  const limit = 10;

  if (!supabase) {
    // Supabase가 없으면 제한 없이 허용 (로컬 개발용)
    return { remaining: limit, limit, used: 0 };
  }

  try {
    let q = supabase
      .from("usage_logs")
      .select("id", { count: "exact", head: true })
      .gte("created_at", start);

    if (params.email) q = q.eq("email", params.email);
    else if (params.ip) q = q.eq("ip", params.ip);

    const { count } = await q;
    const used = count ?? 0;
    return { remaining: Math.max(0, limit - used), limit, used };
  } catch {
    // 에러 발생 시 제한 없이 허용
    return { remaining: limit, limit, used: 0 };
  }
}

export async function bumpUsage(params: { email?: string; ip?: string }) {
  if (!supabase) return; // Supabase가 없으면 무시
  try {
    await supabase.from("usage_logs").insert({
      email: params.email ?? null,
      ip: params.ip ?? null,
    });
  } catch (error) {
    console.warn("[bumpUsage] Failed to log usage:", error);
  }
}

export async function autoSave(params: {
  email?: string;
  genre: string;
  tone: string;
  title: string;
  result: unknown;
}) {
  if (!params.email || !supabase) return; // Supabase가 없으면 무시
  try {
    await supabase.from("generations").insert({
      email: params.email,
      genre: params.genre,
      tone: params.tone,
      title: params.title || "새 작품",
      result: params.result,
    });
  } catch (error) {
    console.warn("[autoSave] Failed to save generation:", error);
  }
}
