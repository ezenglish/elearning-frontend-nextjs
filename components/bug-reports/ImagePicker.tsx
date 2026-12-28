"use client";

/* eslint-disable @next/next/no-img-element -- local previews, nothing for next/image to optimise */
import { useRef, useState, type ClipboardEvent } from "react";
import { ImagePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { notify } from "@/lib/notify";

// The same limits as the backend.
const MAX_IMAGES = 4;
const MAX_SIZE = 5 * 1024 * 1024;
const TYPES = ["image/png", "image/jpeg", "image/webp"];

type PickedImage = { file: File; url: string };

export function usePickedImages() {
  const [images, setImages] = useState<PickedImage[]>([]);

  function add(files: File[]) {
    const usable = files.filter((file) => TYPES.includes(file.type) && file.size <= MAX_SIZE);
    const room = MAX_IMAGES - images.length;
    if (usable.length < files.length) notify.error("Chỉ nhận ảnh PNG, JPG hoặc WebP, mỗi ảnh tối đa 5 MB.");
    else if (usable.length > room) notify.error(`Mỗi lần gửi tối đa ${MAX_IMAGES} ảnh.`);
    const added = usable.slice(0, room).map((file) => ({ file, url: URL.createObjectURL(file) }));
    setImages([...images, ...added]);
  }

  function remove(url: string) {
    URL.revokeObjectURL(url);
    setImages(images.filter((image) => image.url !== url));
  }

  function clear() {
    images.forEach((image) => URL.revokeObjectURL(image.url));
    setImages([]);
  }

  /** For the form around it: a screenshot is usually on the clipboard. */
  function onPaste(event: ClipboardEvent) {
    const files = Array.from(event.clipboardData.files);
    if (!files.length) return;
    event.preventDefault();
    add(files);
  }

  return { images, files: images.map((image) => image.file), add, remove, clear, onPaste };
}

export default function ImagePicker({
  picked: { images, add, remove },
  disabled,
}: {
  picked: ReturnType<typeof usePickedImages>;
  disabled: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div>
      {images.length ? (
        <ul className="mb-3 flex flex-wrap gap-3">
          {images.map(({ file, url }) => (
            <li key={url} className="relative">
              <img src={url} alt={file.name} className="h-24 w-24 rounded-xl border border-border object-cover" />
              <button
                type="button"
                disabled={disabled}
                onClick={() => remove(url)}
                aria-label={`Bỏ ảnh ${file.name}`}
                className="focus-ring absolute right-1 top-1 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-700 shadow hover:text-red-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={disabled || images.length >= MAX_IMAGES}
        onClick={() => input.current?.click()}
      >
        <ImagePlus className="h-5 w-5" aria-hidden="true" />
        Thêm ảnh
      </Button>
      <p className="mt-1.5 text-sm text-slate-600">
        Tối đa {MAX_IMAGES} ảnh, mỗi ảnh 5 MB. Bạn có thể dán ảnh chụp màn hình bằng Ctrl+V.
      </p>
      <input
        ref={input}
        type="file"
        multiple
        accept={TYPES.join(",")}
        aria-label="Chọn ảnh"
        className="hidden"
        onChange={(event) => {
          add(Array.from(event.target.files ?? []));
          // Lets the same file be picked again after it was removed.
          event.target.value = "";
        }}
      />
    </div>
  );
}
