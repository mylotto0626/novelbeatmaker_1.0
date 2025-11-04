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
  if (!email) return false;
  const { data } = await supabase
    .from("profiles")
    .select("plan")
    .eq("email", email)
    .maybeSingle();
  return (data?.plan ?? "free") === "pro";
}

export async function checkQuota(params: { email?: string; ip?: string }) {
  const start = dayjs().startOf("day").toISOString();
  const limit = 10;
  let q = supabase
    .from("usage_logs")
    .select("id", { count: "exact", head: true })
    .gte("created_at", start);

  if (params.email) q = q.eq("email", params.email);
  else if (params.ip) q = q.eq("ip", params.ip);

  const { count } = await q;
  const used = count ?? 0;
  return { remaining: Math.max(0, limit - used), limit, used };
}

export async function bumpUsage(params: { email?: string; ip?: string }) {
  await supabase.from("usage_logs").insert({
    email: params.email ?? null,
    ip: params.ip ?? null,
  });
}

export async function autoSave(params: {
  email?: string;
  genre: string;
  tone: string;
  title: string;
  result: unknown;
}) {
  if (!params.email) return;
  await supabase.from("generations").insert({
    email: params.email,
    genre: params.genre,
    tone: params.tone,
    title: params.title || "새 작품",
    result: params.result,
  });
}
