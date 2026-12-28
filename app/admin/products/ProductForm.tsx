"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Json, ProductRecord } from "@/lib/supabase/database.types";
import type { ProductCategory } from "@/data/types";
import { colorHexFromName, resolveColorHex } from "@/data/colorHex";
import { createClient } from "@/lib/supabase/client";

const CATEGORIES: ProductCategory[] = ["Kurtis", "Dresses", "Tops", "Sarees"];
const SIZES = ["XS", "S", "M", "L", "XL", "Free Size"];
const MAX_PHOTO_SIZE = 10 * 1024 * 1024;
const SUPPORTED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

type ColorRow = { id: string; name: string; hex: string; photos: string[] };
type FormErrors = Record<string, string>;

function isSupportedPhoto(file: File): boolean {
  return (
    SUPPORTED_PHOTO_TYPES.includes(file.type) ||
    /\.(jpe?g|png|webp)$/i.test(file.name)
  );
}

async function compressPhoto(file: File): Promise<Blob> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const image = new window.Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("Unable to read this image."));
      image.src = objectUrl;
    });
    if (!image.naturalWidth || !image.naturalHeight) {
      throw new Error("Unable to read this image.");
    }

    const scale = Math.min(1, 1200 / image.naturalWidth);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Image optimization is unavailable.");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    const webp = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) =>
          blob?.type === "image/webp"
            ? resolve(blob)
            : reject(new Error("Your browser could not create a WebP image.")),
        "image/webp",
        0.8
      );
    });
    return webp;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function readStringList(value: Json | undefined): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function readStringMap(value: Json | undefined): Record<string, string> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.entries(value).filter(
      (entry): entry is [string, string] => typeof entry[1] === "string"
    )
  );
}

function slugFromName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function isValidHex(value: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(value);
}

function readImageMap(value: Json | undefined): Record<string, string[]> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.entries(value).filter(
      (entry): entry is [string, string[]] =>
        Array.isArray(entry[1]) &&
        entry[1].every((image): image is string => typeof image === "string")
    )
  );
}

function getInitialColors(product?: ProductRecord): ColorRow[] {
  if (!product) {
    return [{ id: "new-color-0", name: "", hex: "#B08D57", photos: [] }];
  }
  const colors = readStringList(product.colors);
  const colorHex = readStringMap(product.color_hex);
  const colorImages = readImageMap(product.color_images);
  const firstColor = colors[0];
  if (firstColor && product.image && !colorImages[firstColor]?.includes(product.image)) {
    colorImages[firstColor] = [product.image, ...(colorImages[firstColor] ?? [])];
  }

  return colors.map((name, index) => ({
    id: `existing-color-${index}`,
    name,
    hex: resolveColorHex(name, colorHex[name]),
    photos: colorImages[name] ?? [],
  }));
}

const inputClassName =
  "min-h-11 w-full border border-[#D6CFC3] bg-[#FAF7F2] px-3 py-2 text-sm text-[#222222] outline-none focus:border-[#6B1E2E]";

export default function ProductForm({
  product,
}: {
  product?: ProductRecord;
}) {
  const router = useRouter();
  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(product));
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [category, setCategory] = useState<ProductCategory>(
    CATEGORIES.includes(product?.category as ProductCategory)
      ? (product?.category as ProductCategory)
      : "Kurtis"
  );
  const [description, setDescription] = useState(product?.description ?? "");
  const [sizes, setSizes] = useState<string[]>(() =>
    readStringList(product?.sizes)
  );
  const [colors, setColors] = useState<ColorRow[]>(() =>
    getInitialColors(product)
  );
  const [stock, setStock] = useState(product ? String(product.stock) : "10");
  const [isNew, setIsNew] = useState(product?.is_new ?? false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState("");
  const [photoErrors, setPhotoErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [uploadingColorId, setUploadingColorId] = useState<string | null>(null);
  const [optimizingColorId, setOptimizingColorId] = useState<string | null>(null);

  function validate(): FormErrors {
    const nextErrors: FormErrors = {};
    const cleanName = name.trim();
    const cleanSlug = slug.trim();
    const parsedPrice = Number(price);
    const parsedStock = Number(stock);

    if (!cleanName) nextErrors.name = "Enter a product name.";
    if (!cleanSlug) {
      nextErrors.slug = "Enter a product slug.";
    } else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(cleanSlug)) {
      nextErrors.slug = "Use lowercase letters, numbers, and hyphens.";
    }
    if (!Number.isInteger(parsedPrice) || parsedPrice < 1) {
      nextErrors.price = "Enter a whole price greater than zero.";
    }
    if (!CATEGORIES.includes(category)) {
      nextErrors.category = "Choose a category.";
    }
    if (!description.trim()) {
      nextErrors.description = "Enter a product description.";
    }
    if (sizes.length === 0) nextErrors.sizes = "Choose at least one size.";
    if (colors.length === 0) {
      nextErrors.colors = "Add at least one color.";
    } else {
      const seenColors = new Set<string>();
      colors.forEach((color, index) => {
        const normalizedName = color.name.trim().toLowerCase();
        if (!normalizedName) {
          nextErrors[`color-${index}-name`] = "Enter a color name.";
        } else if (seenColors.has(normalizedName)) {
          nextErrors[`color-${index}-name`] = "Color names must be unique.";
        } else {
          seenColors.add(normalizedName);
        }
        if (!isValidHex(color.hex)) {
          nextErrors[`color-${index}-hex`] = "Use a six-digit hex color.";
        }
        if (color.photos.length === 0) {
          nextErrors[`color-${color.id}-photos`] =
            "Add at least one photo for this color.";
        }
      });
    }
    if (
      !stock.trim() ||
      !Number.isInteger(parsedStock) ||
      parsedStock < 0
    ) {
      nextErrors.stock = "Enter a whole number of zero or more.";
    }
    return nextErrors;
  }

  function toggleSize(size: string) {
    setSizes((current) =>
      current.includes(size)
        ? current.filter((item) => item !== size)
        : [...current, size]
    );
  }

  function updateColor(index: number, field: "name" | "hex", value: string) {
    const suggestedHex = field === "name" ? colorHexFromName(value) : null;
    setColors((current) =>
      current.map((color, currentIndex) =>
        currentIndex === index
          ? field === "name"
            ? {
                ...color,
                name: value,
                hex: suggestedHex ?? color.hex,
              }
            : { ...color, hex: value }
          : color
      )
    );
    setErrors((current) => {
      const next = { ...current };
      delete next[`color-${index}-${field}`];
      if (suggestedHex) delete next[`color-${index}-hex`];
      return next;
    });
  }

  async function addPhotos(colorId: string, selectedFiles: File[]) {
    if (uploadingColorId) return;
    if (selectedFiles.some((file) => file.size > MAX_PHOTO_SIZE)) {
      setPhotoErrors((current) => ({
        ...current,
        [colorId]: "Choose photos no larger than 10 MB each.",
      }));
      return;
    }
    if (selectedFiles.some((file) => !isSupportedPhoto(file))) {
      setPhotoErrors((current) => ({
        ...current,
        [colorId]: "Choose JPG, PNG, or WEBP photos.",
      }));
      return;
    }

    setUploadingColorId(colorId);
    setPhotoErrors((current) => ({ ...current, [colorId]: "" }));
    try {
      const supabase = createClient();
      for (const file of selectedFiles) {
        setOptimizingColorId(colorId);
        const compressedBlob = await compressPhoto(file);
        setOptimizingColorId(null);
        const compressedPhoto = new File(
          [compressedBlob],
          `${crypto.randomUUID()}.webp`,
          { type: "image/webp" }
        );
        const path = `products/${compressedPhoto.name}`;
        const { error } = await supabase.storage
          .from("product-images")
          .upload(path, compressedPhoto, {
            contentType: "image/webp",
            upsert: false,
          });
        if (error) throw new Error(`Unable to upload photo: ${error.message}`);

        const { data } = supabase.storage
          .from("product-images")
          .getPublicUrl(path);
        setColors((current) =>
          current.map((color) =>
            color.id === colorId
              ? { ...color, photos: [...color.photos, data.publicUrl] }
              : color
          )
        );
        setErrors((current) => {
          const next = { ...current };
          delete next[`color-${colorId}-photos`];
          return next;
        });
      }
    } catch (error) {
      setPhotoErrors((current) => ({
        ...current,
        [colorId]:
        error instanceof Error ? error.message : "Unable to upload image."
      }));
    } finally {
      setOptimizingColorId(null);
      setUploadingColorId(null);
    }
  }

  function updatePhotos(
    colorId: string,
    update: (photos: string[]) => string[]
  ) {
    setColors((current) =>
      current.map((color) =>
        color.id === colorId ? { ...color, photos: update(color.photos) } : color
      )
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (uploadingColorId) return;
    const nextErrors = validate();
    setErrors(nextErrors);
    setFormError("");
    if (Object.keys(nextErrors).length > 0) return;

    const colorHex = Object.fromEntries(
      colors.map((color) => [color.name.trim(), color.hex])
    );
    const colorImages = Object.fromEntries(
      colors.map((color) => [color.name.trim(), color.photos])
    );
    const productValues = {
      name: name.trim(),
      slug: slug.trim(),
      price: Number(price),
      category,
      description: description.trim(),
      sizes,
      colors: colors.map((color) => color.name.trim()),
      color_hex: colorHex,
      color_images: colorImages,
      image: colors[0]?.photos[0] ?? "",
      stock: Number(stock),
      is_new: isNew,
    };

    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = product
        ? await supabase
            .from("products")
            .update(productValues)
            .eq("id", product.id)
        : await supabase.from("products").insert(productValues);

      if (error) {
        setFormError(`Unable to save product: ${error.message}`);
        return;
      }

      router.push("/admin/products?saved=1");
      router.refresh();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Unable to save product."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="border border-[#B08D57]/45 bg-[#F1EADF] p-5 sm:p-7"
    >
      {formError && (
        <p role="alert" className="mb-5 text-sm text-red-700">
          {formError}
        </p>
      )}
      <div className="grid gap-x-6 gap-y-5 md:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-xs uppercase tracking-[0.13em]">
            Name
          </span>
          <input
            value={name}
            onChange={(event) => {
              const value = event.target.value;
              setName(value);
              if (!slugEdited) setSlug(slugFromName(value));
            }}
            className={inputClassName}
          />
          {errors.name && <span className="mt-1 block text-sm text-red-700">{errors.name}</span>}
        </label>

        <label className="block">
          <span className="mb-2 block text-xs uppercase tracking-[0.13em]">
            Slug
          </span>
          <input
            value={slug}
            onChange={(event) => {
              setSlugEdited(true);
              setSlug(event.target.value.toLowerCase());
            }}
            className={inputClassName}
          />
          {errors.slug && <span className="mt-1 block text-sm text-red-700">{errors.slug}</span>}
        </label>

        <label className="block">
          <span className="mb-2 block text-xs uppercase tracking-[0.13em]">
            Price (₹)
          </span>
          <input
            type="number"
            min="1"
            step="1"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            className={inputClassName}
          />
          {errors.price && <span className="mt-1 block text-sm text-red-700">{errors.price}</span>}
        </label>

        <label className="block">
          <span className="mb-2 block text-xs uppercase tracking-[0.13em]">
            Category
          </span>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value as ProductCategory)}
            className={inputClassName}
          >
            {CATEGORIES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {errors.category && <span className="mt-1 block text-sm text-red-700">{errors.category}</span>}
        </label>

        <label className="block md:col-span-2">
          <span className="mb-2 block text-xs uppercase tracking-[0.13em]">
            Description
          </span>
          <textarea
            rows={4}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className={`${inputClassName} min-h-28`}
          />
          {errors.description && <span className="mt-1 block text-sm text-red-700">{errors.description}</span>}
        </label>

        <fieldset className="md:col-span-2">
          <legend className="mb-2 text-xs uppercase tracking-[0.13em]">
            Sizes
          </legend>
          <div className="flex flex-wrap gap-2">
            {SIZES.map((size) => (
              <label
                key={size}
                className="flex min-h-11 cursor-pointer items-center gap-2 border border-[#B08D57]/45 bg-[#FAF7F2] px-3 text-sm"
              >
                <input
                  type="checkbox"
                  checked={sizes.includes(size)}
                  onChange={() => toggleSize(size)}
                  className="accent-[#6B1E2E]"
                />
                {size}
              </label>
            ))}
          </div>
          {errors.sizes && <span className="mt-1 block text-sm text-red-700">{errors.sizes}</span>}
        </fieldset>

        <fieldset className="md:col-span-2">
          <legend className="mb-2 text-xs uppercase tracking-[0.13em]">
            Colors
          </legend>
          <div className="space-y-3">
            {colors.map((color, index) => (
              <div
                key={color.id}
                className="border border-[#B08D57]/35 bg-[#FAF7F2] p-3 sm:p-4"
              >
                <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
                  <label className="block">
                    <span className="sr-only">Color name</span>
                    <input
                      value={color.name}
                      onChange={(event) =>
                        updateColor(index, "name", event.target.value)
                      }
                      placeholder="Color name"
                      className={inputClassName}
                    />
                    {errors[`color-${index}-name`] && (
                      <span className="mt-1 block text-sm text-red-700">
                        {errors[`color-${index}-name`]}
                      </span>
                    )}
                  </label>
                  <label className="block">
                    <span className="sr-only">Color hex value</span>
                    <span className="flex items-center gap-2">
                      <input
                        value={color.hex}
                        onChange={(event) =>
                          updateColor(index, "hex", event.target.value)
                        }
                        placeholder="#B08D57"
                        className={inputClassName}
                      />
                      <span
                        aria-label={`${color.name || "Color"} swatch`}
                        className="h-7 w-7 shrink-0 rounded-full border border-[#C9C1B4]"
                        style={{ backgroundColor: color.hex }}
                      />
                    </span>
                    {errors[`color-${index}-hex`] && (
                      <span className="mt-1 block text-sm text-red-700">
                        {errors[`color-${index}-hex`]}
                      </span>
                    )}
                  </label>
                  <button
                    type="button"
                    disabled={uploadingColorId === color.id}
                    onClick={() =>
                      setColors((current) =>
                        current.filter((item) => item.id !== color.id)
                      )
                    }
                    className="min-h-11 border border-[#B08D57]/45 px-3 text-sm text-[#6B1E2E] hover:bg-[#FAF7F2] disabled:opacity-50"
                    aria-label={`Remove ${color.name || "color"}`}
                  >
                    Remove
                  </button>
                </div>

                <div className="mt-3">
                  <label className="inline-flex min-h-11 cursor-pointer items-center border border-[#6B1E2E] px-4 text-xs uppercase tracking-[0.12em] text-[#6B1E2E] hover:bg-[#F1EADF]">
                    Add photos
                    <input
                      type="file"
                      multiple
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      disabled={uploadingColorId !== null}
                      onChange={(event) => {
                        const selectedFiles = Array.from(
                          event.currentTarget.files ?? []
                        );
                        event.currentTarget.value = "";
                        if (selectedFiles.length > 0) {
                          void addPhotos(color.id, selectedFiles);
                        }
                      }}
                      className="sr-only"
                    />
                  </label>
                  {uploadingColorId === color.id && (
                    <p role="status" className="mt-2 text-xs text-[#5C5752]">
                      {optimizingColorId === color.id
                        ? "Optimizing image..."
                        : "Uploading photos..."}
                    </p>
                  )}
                  {photoErrors[color.id] && (
                    <p role="alert" className="mt-2 text-sm text-red-700">
                      {photoErrors[color.id]}
                    </p>
                  )}
                  {errors[`color-${color.id}-photos`] && color.photos.length === 0 && (
                    <p className="mt-2 text-sm text-red-700">
                      {errors[`color-${color.id}-photos`]}
                    </p>
                  )}

                  {color.photos.length > 0 && (
                    <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                      {color.photos.map((photoUrl, photoIndex) => (
                        <article
                          key={`${photoUrl}-${photoIndex}`}
                          className="min-w-0 border border-[#B08D57]/35 bg-[#F1EADF] p-2"
                        >
                          <div className="relative aspect-[3/4] overflow-hidden bg-[#FAF7F2]">
                            <Image
                              src={photoUrl}
                              alt={`${color.name || "Color"} photo ${photoIndex + 1}`}
                              fill
                              unoptimized
                              sizes="(max-width: 640px) 45vw, 160px"
                              className="object-cover"
                            />
                          </div>
                          <div className="mt-2 flex flex-wrap gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                updatePhotos(color.id, (photos) =>
                                  photos.filter((_, itemIndex) => itemIndex !== photoIndex)
                                )
                              }
                              className="min-h-11 flex-1 border border-[#B08D57]/45 px-2 text-[10px] uppercase tracking-[0.08em] text-[#6B1E2E]"
                            >
                              Remove
                            </button>
                            <button
                              type="button"
                              disabled={photoIndex === 0}
                              onClick={() =>
                                updatePhotos(color.id, (photos) => {
                                  const next = [...photos];
                                  const [selected] = next.splice(photoIndex, 1);
                                  next.unshift(selected);
                                  return next;
                                })
                              }
                              className="min-h-11 flex-1 border border-[#B08D57]/45 px-2 text-[10px] uppercase tracking-[0.08em] text-[#6B1E2E] disabled:opacity-40"
                            >
                              Make first
                            </button>
                            <button
                              type="button"
                              disabled={photoIndex === 0}
                              onClick={() =>
                                updatePhotos(color.id, (photos) => {
                                  const next = [...photos];
                                  [next[photoIndex - 1], next[photoIndex]] = [
                                    next[photoIndex],
                                    next[photoIndex - 1],
                                  ];
                                  return next;
                                })
                              }
                              aria-label="Move photo left"
                              className="min-h-11 min-w-11 border border-[#B08D57]/45 text-sm text-[#6B1E2E] disabled:opacity-40"
                            >
                              ←
                            </button>
                            <button
                              type="button"
                              disabled={photoIndex === color.photos.length - 1}
                              onClick={() =>
                                updatePhotos(color.id, (photos) => {
                                  const next = [...photos];
                                  [next[photoIndex], next[photoIndex + 1]] = [
                                    next[photoIndex + 1],
                                    next[photoIndex],
                                  ];
                                  return next;
                                })
                              }
                              aria-label="Move photo right"
                              className="min-h-11 min-w-11 border border-[#B08D57]/45 text-sm text-[#6B1E2E] disabled:opacity-40"
                            >
                              →
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
          {errors.colors && <span className="mt-1 block text-sm text-red-700">{errors.colors}</span>}
          <button
            type="button"
            onClick={() =>
              setColors((current) => [
                ...current,
                {
                  id: `new-color-${crypto.randomUUID()}`,
                  name: "",
                  hex: "#B08D57",
                  photos: [],
                },
              ])
            }
            className="mt-3 min-h-11 border border-[#B08D57]/60 px-4 text-xs uppercase tracking-[0.12em] text-[#6B1E2E] hover:bg-[#FAF7F2]"
          >
            Add color
          </button>
        </fieldset>

        <label className="block">
          <span className="mb-2 block text-xs uppercase tracking-[0.13em]">
            Stock
          </span>
          <input
            type="number"
            min="0"
            step="1"
            value={stock}
            onChange={(event) => setStock(event.target.value)}
            className={inputClassName}
          />
          {errors.stock && <span className="mt-1 block text-sm text-red-700">{errors.stock}</span>}
        </label>

        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={isNew}
            onChange={(event) => setIsNew(event.target.checked)}
            className="h-4 w-4 accent-[#6B1E2E]"
          />
          New
        </label>

      </div>

      <div className="mt-7 flex flex-wrap gap-3 border-t border-[#B08D57]/35 pt-5">
        <button
          type="submit"
          disabled={saving || uploadingColorId !== null}
          className="min-h-11 bg-[#6B1E2E] px-6 text-xs uppercase tracking-[0.14em] text-[#FAF7F2] transition-colors hover:bg-[#541623] disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save product"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/products")}
          className="min-h-11 border border-[#B08D57]/60 px-6 text-xs uppercase tracking-[0.14em] text-[#222222]"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
