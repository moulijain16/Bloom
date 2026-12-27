import fs from "node:fs";
import path from "node:path";

const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"] as const;

// Checks /public for basePath + .jpg, .jpeg, .png, or .webp in order and returns the first existing path, or null.
export function resolveImage(basePath: string): string | null {
  if (!basePath) {
    return null;
  }
  if (/^https?:\/\//i.test(basePath)) {
    return basePath;
  }

  const normalized = basePath.startsWith("/") ? basePath : `/${basePath}`;
  const withoutExt = normalized.replace(/\.(jpg|jpeg|png|webp)$/i, "");
  const publicDir = path.join(process.cwd(), "public");

  for (const ext of IMAGE_EXTENSIONS) {
    const candidatePath = `${withoutExt}${ext}`;
    const diskPath = path.join(publicDir, candidatePath.slice(1));
    if (fs.existsSync(diskPath)) {
      return candidatePath;
    }
  }

  return null;
}
