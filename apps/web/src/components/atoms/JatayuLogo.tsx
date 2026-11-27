import Image from "next/image";

export function JatayuLogo({
  className = "w-40 h-40",
}: {
  className?: string;
}) {
  return (
    <Image
      src="/jatayu-logo-landscape.png"
      alt="Jatayu Logo"
      aria-label="Jatayu Logo"
      width={160}
      height={160}
      className={`rounded-xl object-contain ${className}`}
    />
  );
}
