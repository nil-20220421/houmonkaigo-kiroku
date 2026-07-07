"use client";
import { useState } from "react";
import { downloadElementAsPdf } from "@/lib/pdf";

// 使い方: PDF化したい範囲を <div id="print-area"> で囲み、
// その画面に <PdfButton fileName="担当者会議録_2026-07-07" /> を置くだけです。
// PDFに含めたくない要素(ボタン等)には data-pdf-hide 属性を付けてください。
export default function PdfButton({ targetId = "print-area", fileName }) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  const handleClick = async () => {
    setBusy(true);
    try {
      await downloadElementAsPdf(targetId, fileName, setStatus);
    } finally {
      setBusy(false);
      setTimeout(() => setStatus(""), 5000);
    }
  };

  return (
    <span data-pdf-hide>
      <button
        onClick={handleClick}
        disabled={busy}
        style={{
          padding: "8px 14px",
          backgroundColor: "#2F5D50",
          color: "#fff",
          border: "none",
          borderRadius: 8,
          fontSize: 13,
          fontWeight: 700,
          cursor: "pointer",
          opacity: busy ? 0.6 : 1,
        }}
      >
        {busy ? "作成中…" : "PDF保存"}
      </button>
      {status && (
        <span style={{ marginLeft: 8, fontSize: 12, color: "#5B564C" }}>{status}</span>
      )}
    </span>
  );
}
