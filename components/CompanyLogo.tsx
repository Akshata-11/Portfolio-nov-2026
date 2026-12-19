const PALETTE = [
  "#fd010c",
  "#0ea5e9",
  "#16a34a",
  "#9333ea",
  "#ea580c",
  "#0f766e",
];

function initials(name: string) {
  const words = name.replace(/\(.*?\)/g, "").trim().split(/\s+/);
  const letters = words
    .filter((w) => /[A-Za-z]/.test(w[0]))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase());
  return letters.join("") || name[0]?.toUpperCase() || "?";
}

function colorFor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return PALETTE[hash % PALETTE.length];
}

export default function CompanyLogo({
  company,
  className,
}: {
  company: string;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      style={{ backgroundColor: colorFor(company) }}
      className={`flex shrink-0 items-center justify-center rounded-xl font-serif text-sm font-bold italic text-white ${className ?? "h-11 w-11"}`}
    >
      {initials(company)}
    </div>
  );
}
