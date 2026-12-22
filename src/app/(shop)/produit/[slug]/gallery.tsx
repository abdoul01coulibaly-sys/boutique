"use client";

import { ProductImage } from "@/components/product-image";

export function ProductGallery({ images, name, index: i, onIndex: setI }: { images: string[]; name: string; index: number; onIndex: (i: number) => void }) {
  return (
    <div>
      <div className="aspect-[4/5] overflow-hidden bg-sable">
        <ProductImage src={images[i]} alt={name} className="h-full w-full" />
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-3">
          {images.map((src, idx) => (
            <button
              key={src + idx}
              onClick={() => setI(idx)}
              className={`h-20 w-16 overflow-hidden border ${idx === i ? "border-noir" : "border-transparent opacity-70"}`}
              aria-label={`Image ${idx + 1}`}
            >
              <ProductImage src={src} alt="" className="h-full w-full" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
