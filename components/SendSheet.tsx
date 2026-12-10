"use client";
import { useState } from "react";
import Flower from "./Flower";

const REASONS = ["谢谢做饭", "今天辛苦了", "逗我笑了", "好好吃饭"];

export default function SendSheet({ onClose, onSend, busy, error }: { onClose: () => void; onSend: (n: number, note: string) => void; busy: boolean; error: string }) {
  const [n, setN] = useState(1);
  const [custom, setCustom] = useState(false);
  const [note, setNote] = useState("");

  return (
    <div className="fixed inset-0 z-30 flex items-end bg-ink/30" onClick={onClose}>
      <div role="dialog" aria-label="送花给 TA" className="mx-auto w-full max-w-md rounded-t-[2rem] bg-paper p-6 pb-8" onClick={(e) => e.stopPropagation()}>
        <h2 className="mb-4 font-display text-2xl">送几朵给 TA？</h2>
        <div className="flex flex-wrap items-center gap-2">
          {[1, 3, 5].map((v) => (
            <button key={v} className={`chip ${!custom && n === v ? "chip-on" : ""}`} onClick={() => { setCustom(false); setN(v); }}>
              {v} 朵
            </button>
          ))}
          <button className={`chip ${custom ? "chip-on" : ""}`} onClick={() => setCustom(true)}>自定义</button>
          {custom && (
            <input type="number" min={1} max={99} value={n} aria-label="小红花数量"
              onChange={(e) => setN(Math.max(1, Math.min(99, Number(e.target.value) || 1)))}
              className="w-20 rounded-full border border-blush bg-white px-3 py-1.5 text-center" />
          )}
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {REASONS.map((r) => (
            <button key={r} className={`chip ${note === r ? "chip-on" : ""}`} onClick={() => setNote(r)}>{r}</button>
          ))}
        </div>
        <input value={note} maxLength={30} onChange={(e) => setNote(e.target.value)} placeholder="写一句送花理由（可不写）"
          className="mt-3 w-full rounded-2xl border border-blush bg-white px-4 py-3 outline-none focus:border-bloom" />
        {error && <p role="alert" className="mt-3 text-sm text-bloom">{error}</p>}
        <button className="btn mt-6 flex w-full items-center justify-center gap-2" disabled={busy} onClick={() => onSend(n, note)}>
          <Flower size={22} className="rounded-full bg-white" /> 送出 {n} 朵
        </button>
      </div>
    </div>
  );
}
