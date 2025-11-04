"use client";

import ProLock from "./ProLock";

export default function UpgradeBanner() {
  return (
    <div className="mb-4 rounded-lg border border-white/10 bg-black/20 p-3 flex items-center justify-between">
      <span className="text-sm opacity-90">
        Pro로 업그레이드하면 더 강력한 모델과 확장/자동저장 기능을 사용할 수
        있습니다.
      </span>
      <ProLock label="Pro 업그레이드" />
    </div>
  );
}
