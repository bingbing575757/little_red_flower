import { supabase } from "./supabase";

export function publicImageUrl(path?: string | null) {
  if (!path || !supabase) return undefined;
  return supabase.storage.from("gift-images").getPublicUrl(path).data.publicUrl;
}

// 手机原图动辄 5MB+，上传前缩到最长边 1024px 的 JPEG
export async function compressImage(file: File, max = 1024): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * s);
  c.height = Math.round(bmp.height * s);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("compress"))), "image/jpeg", 0.85));
}
