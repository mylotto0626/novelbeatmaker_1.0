"use client";

import { useState } from "react";

export default function UpgradeModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [email, setEmail] = useState("");

  if (!open) return null;

  async function goCheckout() {
    if (!email || !email.includes("@")) {
      alert("결제 이메일을 입력하세요");
      return;
    }
    const r = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await r.json();
    if (data?.url) window.location.href = data.url;
    else alert(data?.error || "결제 세션 생성 실패");
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="max-w-lg w-full bg-[#0F172A] text-white rounded-xl p-6">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-xl font-semibold">Pro 업그레이드</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            ✕
          </button>
        </div>
        <ul className="list-disc pl-5 space-y-1 text-sm mb-4 opacity-90">
          <li>더 강력한 모델(기본 gpt-5o, 미지원시 gpt-4o)</li>
          <li>다음 비트를 씬으로 확장 기능</li>
          <li>자동 저장 & 히스토리</li>
          <li>Notion/Docs 내보내기(추가 예정)</li>
          <li>무료 10회 제한 해제</li>
        </ul>
        <div className="bg-black/20 rounded p-3 mb-4 text-sm">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold">$2.00 (₩ 2,000원)</span>
            <span>/ 월 (테스트)</span>
          </div>
          <div className="text-xs opacity-70">
            테스트 카드는 4242 4242 4242 4242
          </div>
        </div>
        <label className="text-sm block mb-1">결제 이메일</label>
        <input
          className="w-full bg-black/30 border border-white/10 rounded px-3 py-2 mb-3"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button
          onClick={goCheckout}
          className="w-full bg-indigo-600 hover:bg-indigo-500 rounded py-2 font-medium"
        >
          결제 진행
        </button>
      </div>
    </div>
  );
}
