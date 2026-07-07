"use client";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

// ============================================================
// PDF生成(アーティファクト版で確立した方式の移植)
// 指定した要素を画像化してA4のPDFに変換し、端末に応じた最適な方法で渡します。
//   - iPhone/Android: 「共有して保存する」パネル → 共有シート(ファイルに保存/プリント)
//   - Windows/Mac: 直接ダウンロード
//   - どちらも失敗時: 「ファイルを開く」フォールバックパネル
// 日本語はラスタライズ(画像化)されるため、フォント埋め込み不要で確実に表示されます。
// ============================================================

export async function downloadElementAsPdf(elementId, fileName, onStatus) {
  try {
    if (onStatus) onStatus("PDFを作成しています…(数秒かかります)");

    const src = document.getElementById(elementId);
    if (!src) throw new Error("印刷対象が見つかりません");

    // 画面外に複製して撮影(非表示要素やスクロール中でも全体を確実に取得するため)
    const clone = src.cloneNode(true);
    clone.id = "pdf-capture";
    clone.style.cssText =
      "position:absolute;left:-10000px;top:0;width:800px;background:#ffffff;display:block;padding:24px;border:none;border-radius:0;";
    document.body.appendChild(clone);
    clone.querySelectorAll("[data-pdf-hide]").forEach((el) => {
      el.style.display = "none";
    });

    let canvas;
    try {
      canvas = await html2canvas(clone, { scale: 2, backgroundColor: "#ffffff", useCORS: true, logging: false });
    } finally {
      clone.remove();
    }

    // A4縦に複数ページ分割
    const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
    const pageW = 210,
      pageH = 297,
      margin = 8;
    const imgW = pageW - margin * 2;
    const pagePx = Math.floor(((pageH - margin * 2) * canvas.width) / imgW);
    const pageCanvas = document.createElement("canvas");
    pageCanvas.width = canvas.width;
    let sy = 0;
    let first = true;
    while (sy < canvas.height) {
      const sliceH = Math.min(pagePx, canvas.height - sy);
      pageCanvas.height = sliceH;
      const ctx = pageCanvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, pageCanvas.width, sliceH);
      ctx.drawImage(canvas, 0, sy, canvas.width, sliceH, 0, 0, canvas.width, sliceH);
      const img = pageCanvas.toDataURL("image/jpeg", 0.92);
      if (!first) pdf.addPage();
      pdf.addImage(img, "JPEG", margin, margin, imgW, (sliceH * imgW) / canvas.width);
      first = false;
      sy += sliceH;
    }

    const safeName = `${(fileName || "記録").replace(/[\\/:*?"<>|]/g, "_")}.pdf`;
    const blob = pdf.output("blob");
    await deliverFile(blob, safeName, onStatus);
  } catch (e) {
    if (onStatus) onStatus("PDF作成に失敗しました。もう一度お試しください");
  }
}

// 端末の種類に合わせて最適な方法でファイルを渡す
export async function deliverFile(blob, safeName, onStatus) {
  const ua = navigator.userAgent || "";
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/.test(ua);

  if (isIOS || isAndroid) {
    // スマホ: パネルを表示し、タップの瞬間に共有シートを開く
    // (生成に時間がかかると直接の共有がブロックされるため、必ずワンタップを挟む)
    showFileOverlay(blob, safeName, onStatus);
    return;
  }

  // PC: 通常のダウンロード
  try {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = safeName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    if (onStatus) onStatus("PDFをダウンロードしました(ダウンロードフォルダをご確認ください)");
    return;
  } catch (e) {
    /* フォールバックへ */
  }
  showFileOverlay(blob, safeName, onStatus);
}

function showFileOverlay(blob, name, onStatus) {
  const url = URL.createObjectURL(blob);
  const old = document.getElementById("pdf-overlay");
  if (old) old.remove();

  const wrap = document.createElement("div");
  wrap.id = "pdf-overlay";
  wrap.style.cssText =
    "position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:9999;display:flex;align-items:center;justify-content:center;padding:24px;";
  const box = document.createElement("div");
  box.style.cssText = "background:#fff;border-radius:16px;max-width:320px;width:100%;padding:20px;text-align:center;font-family:sans-serif;";
  box.innerHTML =
    '<p style="font-size:14px;font-weight:700;color:#24312C;margin:0 0 8px;">ファイルができました</p>' +
    '<p style="font-size:11px;color:#5B564C;margin:0 0 14px;line-height:1.7;">「共有して保存する」から<br/>「ファイルに保存」や「プリント」を選べます。</p>';
  const close = () => {
    wrap.remove();
    setTimeout(() => URL.revokeObjectURL(url), 120000);
  };

  const canShareFile = (() => {
    try {
      const f = new File([blob], name, { type: blob.type || "application/pdf" });
      return !!(navigator.canShare && navigator.canShare({ files: [f] }) && navigator.share);
    } catch (e) {
      return false;
    }
  })();

  if (canShareFile) {
    const shareBtn = document.createElement("button");
    shareBtn.textContent = "共有して保存する";
    shareBtn.style.cssText =
      "display:block;width:100%;background:#2F5D50;color:#fff;font-size:14px;font-weight:700;padding:11px;border:none;border-radius:10px;margin-bottom:8px;cursor:pointer;";
    shareBtn.addEventListener("click", async () => {
      try {
        const file = new File([blob], name, { type: blob.type || "application/pdf" });
        await navigator.share({ files: [file], title: name });
        close();
      } catch (e) {
        if (e && e.name === "AbortError") return;
        if (onStatus) onStatus("共有が開けませんでした。「ファイルを開く」から保存してください");
      }
    });
    box.appendChild(shareBtn);
  }

  const a = document.createElement("a");
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener";
  a.download = name;
  a.textContent = "ファイルを開く";
  a.style.cssText = canShareFile
    ? "display:block;background:#fff;color:#2F5D50;font-size:13px;font-weight:700;padding:10px;border:1px solid #DDD8CC;border-radius:10px;text-decoration:none;margin-bottom:8px;"
    : "display:block;background:#2F5D50;color:#fff;font-size:14px;font-weight:700;padding:11px;border-radius:10px;text-decoration:none;margin-bottom:8px;";
  box.appendChild(a);

  const closeBtn = document.createElement("button");
  closeBtn.textContent = "閉じる";
  closeBtn.style.cssText = "background:none;border:none;color:#9B9587;font-size:12px;padding:6px;width:100%;cursor:pointer;";
  closeBtn.addEventListener("click", close);
  wrap.addEventListener("click", (e) => {
    if (e.target === wrap) close();
  });
  box.appendChild(closeBtn);
  wrap.appendChild(box);
  document.body.appendChild(wrap);
}
