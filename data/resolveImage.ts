import fs from "node:fs";
import path from "node:path";

const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"] as const;
const VIEW_ORDER = ["front", "back", "side", "detail"] as const;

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

// Discovers all existing sibling view files (front -> back -> side -> detail) in /public/images/products/ for a product image.
export function resolveSiblingProductViews(
  seedImage: string | null,
  existingPaths: string[] = []
): string[] {
  const merged = new Set<string>(existingPaths.filter(Boolean));
  if (seedImage) {
    merged.add(seedImage);
  }

  const localSeed = Array.from(merged).find((item) =>
    item.startsWith("/images/products/")
  );
  if (!localSeed) {
    return Array.from(merged);
  }

  const baseName = path.posix.basename(localSeed);
  const parsedSeed = baseName.match(
    /^(kurti|kuti|dress|top|saree)-(\d+)-([a-z0-9-]+)-(front|back|backview|side|detail)\.(jpg|jpeg|png|webp)$/i
  );
  if (!parsedSeed) {
    return Array.from(merged);
  }

  const [, rawCategory, num, rawColor] = parsedSeed;
  const normalizedColor = rawColor.toLowerCase().replace(/-/g, "");
  const categoryPattern =
    rawCategory.toLowerCase() === "kurti" || rawCategory.toLowerCase() === "kuti"
      ? "(?:kurti|kuti)"
      : rawCategory.toLowerCase();

  const productsDir = path.join(process.cwd(), "public", "images", "products");
  if (!fs.existsSync(productsDir)) {
    return Array.from(merged);
  }

  const byView: Partial<Record<(typeof VIEW_ORDER)[number], string>> = {};
  const fileRegex = new RegExp(
    `^${categoryPattern}-${num}-([a-z0-9-]+)-(front|back|backview|side|detail)\\.(jpg|jpeg|png|webp)$`,
    "i"
  );

  for (const fileName of fs.readdirSync(productsDir).sort()) {
    const match = fileName.match(fileRegex);
    if (!match) {
      continue;
    }

    const fileColor = match[1].toLowerCase().replace(/-/g, "");
    if (fileColor !== normalizedColor) {
      continue;
    }

    const rawView = match[2].toLowerCase();
    const view = (rawView === "backview" ? "back" : rawView) as (typeof VIEW_ORDER)[number];
    if (!byView[view]) {
      byView[view] = `/images/products/${fileName}`;
    }
  }

  const orderedLocal = VIEW_ORDER.map((v) => byView[v]).filter(
    (item): item is string => Boolean(item)
  );
  const remoteOrOther = Array.from(merged).filter(
    (item) => !orderedLocal.includes(item)
  );

  return [...orderedLocal, ...remoteOrOther];
}
