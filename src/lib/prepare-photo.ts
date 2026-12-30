const MAX_SIDE = 2000;
const MAX_INPUT_BYTES = 30 * 1024 * 1024;

export type Prepared = { blob: Blob; extension: "webp" | "jpg" | "png"; cutout: boolean };

/**
 * Shrinks a phone or camera photo in the browser before it is uploaded, so the
 * site stays fast whatever the owner picks. Spots cut-outs by their see-through corners.
 */
export async function preparePhoto(file: File): Promise<Prepared> {
  if (!file.type.startsWith("image/")) throw new Error("Choose a photo: JPG, PNG or WebP.");
  if (file.size > MAX_INPUT_BYTES) throw new Error("That photo is over 30 MB. Choose a smaller one.");
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error("This photo couldn't be opened. Save it as a JPG or PNG and try again.");
  });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const corners = [
    [2, 2],
    [canvas.width - 3, 2],
    [2, canvas.height - 3],
    [canvas.width - 3, canvas.height - 3],
  ] as const;
  const cutout = corners.every(([x, y]) => (ctx.getImageData(Math.max(0, x), Math.max(0, y), 1, 1).data[3] ?? 255) < 10);
  const encode = (type: string, quality?: number) => new Promise<Blob | null>((done) => canvas.toBlob(done, type, quality));
  // Browsers that can't write WebP hand back a PNG instead, so check what came out.
  const webp = await encode("image/webp", 0.84);
  if (webp?.type === "image/webp") return { blob: webp, extension: "webp", cutout };
  const other = await (cutout ? encode("image/png") : encode("image/jpeg", 0.86));
  if (!other) throw new Error("This photo couldn't be prepared. Try a different one.");
  return { blob: other, extension: cutout ? "png" : "jpg", cutout };
}
