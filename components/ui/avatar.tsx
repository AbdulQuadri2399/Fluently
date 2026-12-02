import { cn } from "@/lib/utils";

/** Two initials from an email or a name ("ada.lovelace@…" → "AL"). */
export function initials(from: string) {
  const local = from.split("@")[0] ?? "";
  const parts = local.split(/[\s._-]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? local[1] ?? "")).toUpperCase();
}

/**
 * A person's initials in a small circle (04 section 3), or their picture when there is one.
 * Decorative: the name or email always sits next to it or in the control's spoken name.
 * Uses only its own tokens; see avatar.meta.ts.
 */
export function Avatar({
  name,
  src,
  size = "sm",
  className,
}: {
  name: string;
  src?: string | null;
  size?: "sm" | "md";
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center overflow-hidden rounded-full border border-(color:--avatar-border) bg-(--avatar-canvas) font-medium text-(color:--avatar-ink)",
        size === "sm" ? "size-6 text-[11px]" : "size-8 text-caption",
        className,
      )}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- tiny avatar from any host
        <img src={src} alt="" className="size-full object-cover" />
      ) : (
        initials(name)
      )}
    </span>
  );
}
