import Image from "next/image";

/** The EasyEnglish logo file already contains the wordmark, so no text sits next to it. */
export default function BrandLogo({ className = "h-12" }: { className?: string }) {
  return (
    <Image
      src="/1.jpg"
      alt="Easy English"
      width={734}
      height={298}
      priority
      className={`w-auto object-contain ${className}`}
    />
  );
}
