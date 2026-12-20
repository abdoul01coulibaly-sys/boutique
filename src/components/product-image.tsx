/* eslint-disable @next/next/no-img-element */
export function ProductImage({ src, alt, className = "" }: { src?: string; alt: string; className?: string }) {
  if (!src) {
    return (
      <div className={`flex items-center justify-center bg-stone-100 text-stone-400 ${className}`}>
        <span className="text-xs uppercase tracking-widest">Sans image</span>
      </div>
    );
  }
  return <img src={src} alt={alt} className={`object-cover ${className}`} />;
}
