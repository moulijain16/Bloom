"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Json, ProductRecord } from "@/lib/supabase/database.types";
import type { ProductCategory } from "@/data/types";
import { createClient } from "@/lib/supabase/client";

const CATEGORIES: ProductCategory[] = ["Kurtis", "Dresses", "Tops", "Sarees"];
const SIZES = ["XS", "S", "M", "L", "XL", "Free Size"];

type ColorRow = { name: string; hex: string };
type FormErrors = Record<string, string>;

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

function isSupportedImagePath(value: string): boolean {
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  const configuredSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!configuredSupabaseUrl) return false;

  try {
    const imageUrl = new URL(value);
    const supabaseUrl = new URL(configuredSupabaseUrl);
    return (
      imageUrl.origin === supabaseUrl.origin &&
      imageUrl.pathname.startsWith(
        "/storage/v1/object/public/product-images/"
      )
    );
  } catch {
    return false;
  }
}

function getInitialColors(product?: ProductRecord): ColorRow[] {
  if (!product) return [{ name: "", hex: "#B08D57" }];
  const colors = readStringList(product.colors);
  const colorHex = readStringMap(product.color_hex);
  return colors.map((name) => ({
    name,
    hex: colorHex[name] ?? "#B08D57",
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
  const [imagePath, setImagePath] = useState(product?.image ?? "");
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [uploadedImage, setUploadedImage] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!photo) {
      setPhotoPreview("");
      return;
    }

    const objectUrl = URL.createObjectURL(photo);
    setPhotoPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [photo]);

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
      });
    }
    if (
      !stock.trim() ||
      !Number.isInteger(parsedStock) ||
      parsedStock < 0
    ) {
      nextErrors.stock = "Enter a whole number of zero or more.";
    }
    if (!isSupportedImagePath(imagePath.trim())) {
      nextErrors.image =
        "Use a local public image path or a product-images URL.";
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

  function updateColor(index: number, field: keyof ColorRow, value: string) {
    setColors((current) =>
      current.map((color, currentIndex) =>
        currentIndex === index ? { ...color, [field]: value } : color
      )
    );
    setErrors((current) => {
      const next = { ...current };
      delete next[`color-${index}-${field}`];
      return next;
    });
  }

  async function uploadPhoto() {
    if (!photo) {
      setUploadError("Choose an image before uploading.");
      return;
    }
    if (!photo.type.startsWith("image/")) {
      setUploadError("Choose an image file.");
      return;
    }
    if (photo.size > 5 * 1024 * 1024) {
      setUploadError("Choose an image smaller than 5 MB.");
      return;
    }

    setUploading(true);
    setUploadError("");
    try {
      const extension =
        photo.name.split(".").pop()?.replace(/[^a-z0-9]/gi, "").toLowerCase() ||
        "jpg";
      const path = `products/${crypto.randomUUID()}.${extension}`;
      const supabase = createClient();
      const { error } = await supabase.storage
        .from("product-images")
        .upload(path, photo, { contentType: photo.type, upsert: false });

      if (error) {
        setUploadError(`Unable to upload image: ${error.message}`);
        return;
      }

      const { data } = supabase.storage
        .from("product-images")
        .getPublicUrl(path);
      setUploadedImage(data.publicUrl);
      setPhoto(null);
    } catch (error) {
      setUploadError(
        error instanceof Error ? error.message : "Unable to upload image."
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    setFormError("");
    if (Object.keys(nextErrors).length > 0) return;

    const colorHex = Object.fromEntries(
      colors.map((color) => [color.name.trim(), color.hex])
    );
    const colorImages = product?.color_images ?? {};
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
      image: imagePath.trim(),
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
                key={index}
                className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
              >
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
                  <input
                    value={color.hex}
                    onChange={(event) =>
                      updateColor(index, "hex", event.target.value)
                    }
                    placeholder="#B08D57"
                    className={inputClassName}
                  />
                  {errors[`color-${index}-hex`] && (
                    <span className="mt-1 block text-sm text-red-700">
                      {errors[`color-${index}-hex`]}
                    </span>
                  )}
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setColors((current) =>
                      current.filter((_, currentIndex) => currentIndex !== index)
                    )
                  }
                  className="min-h-11 border border-[#B08D57]/45 px-3 text-sm text-[#6B1E2E] hover:bg-[#FAF7F2]"
                  aria-label={`Remove ${color.name || "color"}`}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          {errors.colors && <span className="mt-1 block text-sm text-red-700">{errors.colors}</span>}
          <button
            type="button"
            onClick={() =>
              setColors((current) => [...current, { name: "", hex: "#B08D57" }])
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

        <div className="md:col-span-2">
          <label className="block">
            <span className="mb-2 block text-xs uppercase tracking-[0.13em]">
              Main image path or URL
            </span>
            <input
              value={imagePath}
              onChange={(event) => setImagePath(event.target.value)}
              placeholder="/images/products/example.png"
              className={inputClassName}
            />
            {errors.image && <span className="mt-1 block text-sm text-red-700">{errors.image}</span>}
          </label>
          <label className="mt-4 block">
            <span className="mb-2 block text-xs uppercase tracking-[0.13em]">
              Upload a photo
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={(event) => {
                setPhoto(event.target.files?.[0] ?? null);
                setUploadedImage("");
                setUploadError("");
              }}
              className="block min-h-11 w-full text-sm text-[#5C5752] file:mr-4 file:min-h-11 file:border-0 file:bg-[#6B1E2E] file:px-4 file:text-xs file:uppercase file:tracking-[0.12em] file:text-[#FAF7F2]"
            />
          </label>
          {photoPreview && (
            <div className="mt-3 flex flex-wrap items-center gap-4">
              <div className="relative h-32 w-24 bg-[#FAF7F2]">
                <Image
                  src={photoPreview}
                  alt="Selected product photo preview"
                  fill
                  unoptimized
                  sizes="96px"
                  className="object-cover"
                />
              </div>
              <button
                type="button"
                onClick={() => void uploadPhoto()}
                disabled={uploading}
                className="min-h-11 border border-[#6B1E2E] px-4 text-xs uppercase tracking-[0.12em] text-[#6B1E2E] disabled:opacity-50"
              >
                {uploading ? "Uploading…" : "Upload photo"}
              </button>
            </div>
          )}
          {uploadError && (
            <p role="alert" className="mt-2 text-sm text-red-700">
              {uploadError}
            </p>
          )}
          {uploadedImage && (
            <div className="mt-4 flex flex-wrap items-center gap-4 border border-[#B08D57]/45 bg-[#FAF7F2] p-3">
              <div className="relative h-20 w-16 shrink-0">
                <Image
                  src={uploadedImage}
                  alt="Uploaded product photo"
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm text-[#222222]">Photo uploaded</p>
                <p className="mt-1 break-all text-xs text-[#5C5752]">
                  {uploadedImage}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setImagePath(uploadedImage);
                  setErrors((current) => {
                    const next = { ...current };
                    delete next.image;
                    return next;
                  });
                }}
                className="min-h-11 border border-[#6B1E2E] px-3 text-xs uppercase tracking-[0.1em] text-[#6B1E2E]"
              >
                Set as main image
              </button>
            </div>
          )}
          {isSupportedImagePath(imagePath) && (
            <div className="mt-4 flex items-center gap-4">
              <div className="relative h-24 w-20 shrink-0 bg-[#FAF7F2]">
                <Image
                  src={imagePath}
                  alt="Current main product image"
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>
              <p className="break-all text-xs text-[#5C5752]">
                Current main image
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-7 flex flex-wrap gap-3 border-t border-[#B08D57]/35 pt-5">
        <button
          type="submit"
          disabled={saving || uploading}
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
