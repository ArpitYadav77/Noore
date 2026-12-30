"use client";
/** Shrinks a phone photo in the browser before upload, which also applies its rotation and removes location data. */
export async function shrinkPhoto(file: File, max = 1600): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => { throw new Error("That file could not be opened. Please choose a JPG, PNG or WebP photo."); });
  const s = Math.min(1, max / Math.max(bitmap.width, bitmap.height)); const canvas = document.createElement("canvas"); canvas.width = Math.round(bitmap.width * s); canvas.height = Math.round(bitmap.height * s);
  const ctx = canvas.getContext("2d")!; ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height); bitmap.close();
  return new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error("That photo could not be prepared."))), "image/jpeg", 0.88));
}
export async function uploadPhoto(file: File): Promise<string> {
  const body = new FormData(); body.append("file", new File([await shrinkPhoto(file)], "photo.jpg", { type: "image/jpeg" }));
  const res = await fetch("/api/uploads", { method: "POST", body }).catch(() => { throw new Error("The photo could not be uploaded. Please check your connection."); });
  const data = (await res.json().catch(() => null)) as { url?: string; error?: string } | null;
  if (!res.ok || !data?.url) throw new Error(data?.error ?? "The photo could not be uploaded.");
  return data.url;
}
