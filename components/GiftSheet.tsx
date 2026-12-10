"use client";
import { useMemo, useState } from "react";
import type { Gift, GiftInput } from "./DataProvider";
import { publicImageUrl } from "@/lib/image";

export default function GiftSheet({ gift, onClose, onSave }: { gift: Gift | null; onClose: () => void; onSave: (g: GiftInput) => Promise<string | null> }) {
  const [name, setName] = useState(gift?.name ?? "");
  const [cost, setCost] = useState(gift?.cost ?? 5);
  const [desc, setDesc] = useState(gift?.description ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const shown = useMemo(() => (file ? URL.createObjectURL(file) : publicImageUrl(gift?.image_path)), [file, gift]);

  async function submit() {
    setBusy(true); setErr("");
    const e = await onSave({ id: gift?.id, name: name.trim(), cost, description: desc.trim(), file, oldImage: gift?.image_path });
    setBusy(false);
    if (e) setErr(e); else onClose();
  }

  return (
    <div className="fixed inset-0 z-30 flex items-end bg-ink/30" onClick={onClose}>
      <div role="dialog" aria-label={gift ? "编辑礼物" : "新增礼物"} className="mx-auto max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-[2rem] bg-paper p-6 pb-8" onClick={(e) => e.stopPropagation()}>
        <h2 className="mb-4 font-display text-2xl">{gift ? "编辑礼物" : "新增礼物"}</h2>
        <label className="mb-4 flex h-32 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-petal bg-blush/30 text-sm text-mute">
          {shown ? <img src={shown} alt="礼物图片预览" className="h-full w-full object-cover" /> : "点这里上传礼物图片"}
          <input type="file" accept="image/*" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </label>
        <input value={name} maxLength={20} onChange={(e) => setName(e.target.value)} placeholder="礼物名称，例如：一次按摩"
          className="mb-3 w-full rounded-2xl border border-blush bg-white px-4 py-3 outline-none focus:border-bloom" />
        <label className="mb-3 flex items-center justify-between rounded-2xl border border-blush bg-white px-4 py-3">
          <span>需要小红花</span>
          <input type="number" min={1} max={999} value={cost} onChange={(e) => setCost(Math.max(1, Math.min(999, Number(e.target.value) || 1)))}
            className="w-20 text-right font-bold text-bloom outline-none" />
        </label>
        <textarea value={desc} maxLength={60} rows={2} onChange={(e) => setDesc(e.target.value)} placeholder="礼物描述（可不写）"
          className="mb-4 w-full resize-none rounded-2xl border border-blush bg-white px-4 py-3 outline-none focus:border-bloom" />
        {err && <p role="alert" className="mb-3 text-sm text-bloom">{err}</p>}
        <button className="btn w-full" disabled={busy || !name.trim()} onClick={submit}>{busy ? "保存中…" : "保存礼物"}</button>
      </div>
    </div>
  );
}
