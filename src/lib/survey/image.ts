export async function compressImage(file: Blob): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const max = 1600;
    const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Kanvas tidak tersedia");
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((result) => resolve(result), "image/jpeg", 0.74),
    );
    if (!blob) throw new Error("Foto gagal dikecilkan");
    return blob;
  } catch (error) {
    if (file.type === "image/jpeg") return file;
    const message = error instanceof Error ? error.message : "Foto tidak bisa dibaca";
    throw new Error(`${message}. Ambil ulang dalam format JPG.`);
  }
}
