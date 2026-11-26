export function JatayuLogo({
  className = "w-40 h-40",
}: {
  className?: string;
}) {
  return (
    <img
      src="/jatayu-logo-landscape.png"
      alt="Jatayu Logo"
      aria-label="Jatayu Logo"
      className={`rounded-xl object-contain ${className}`}
    />
  );
}
