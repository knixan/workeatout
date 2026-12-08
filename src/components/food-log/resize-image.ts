"use client";

import {
  FOOD_PHOTO_MAX_BYTES,
  FOOD_PHOTO_MAX_SIDE,
} from "@/lib/schemas/gemini";

/**
 * Förminskar en bild från kameran till JPEG med längsta sidan högst
 * FOOD_PHOTO_MAX_SIDE, så att den ryms i en server action (högst 1 MB).
 * Sänker kvaliteten tills filen är under FOOD_PHOTO_MAX_BYTES. Ger `null` om
 * webbläsaren inte kan läsa bilden. Metadata (t.ex. GPS-position) följer inte
 * med – canvas sparar bara pixlarna.
 */
export async function resizeImage(file: File): Promise<Blob | null> {
  let bitmap: ImageBitmap;
  try {
    // imageOrientation: bilden roteras som kameran tog den.
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    return null;
  }

  const scale = Math.min(
    1,
    FOOD_PHOTO_MAX_SIDE / Math.max(bitmap.width, bitmap.height),
  );
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    return null;
  }
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  for (const quality of [0.82, 0.7, 0.55, 0.4]) {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", quality),
    );
    if (blob && blob.size <= FOOD_PHOTO_MAX_BYTES) {
      return blob;
    }
  }
  return null;
}
