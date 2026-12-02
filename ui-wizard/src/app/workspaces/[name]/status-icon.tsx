import Image from "next/image";
import complete from "@/assets/icons/complete.svg";
import locked from "@/assets/icons/locked.svg";
import missing from "@/assets/icons/missing.svg";
import optional from "@/assets/icons/optional.svg";
import warning from "@/assets/icons/warning.svg";

const ICONS = { complete, warning, locked, missing, optional };

const LABELS = {
  complete: "Complete",
  warning: "Something is missing",
  locked: "Locked: complete the earlier steps first",
  missing: "Missing",
  optional: "Not needed for this design",
};

export type StatusKind = keyof typeof ICONS;

/** A status icon. Its colors live in the SVG file, so the only choice here is the size. */
export function StatusIcon({ kind, size = 16, label = LABELS[kind] }: { kind: StatusKind; size?: number; label?: string }) {
  return <Image src={ICONS[kind]} alt={label} title={label} width={size} height={size} style={{ verticalAlign: "text-bottom" }} />;
}
