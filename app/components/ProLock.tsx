"use client";

import { useState } from "react";
import UpgradeModal from "./UpgradeModal";

export default function ProLock({
  label = "Pro 기능",
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`relative opacity-70 border rounded px-3 py-2 ${className}`}
        title="Pro 기능입니다"
      >
        {label} 🔒
      </button>
      <UpgradeModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
