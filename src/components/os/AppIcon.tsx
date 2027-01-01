import { createElement } from "react";
import type { LucideProps } from "lucide-react";
import { getIconByName } from "@/lib/icons";

/** Renders a configured app icon by name */
export default function AppIcon({ name, ...props }: { name: string } & LucideProps) {
  return createElement(getIconByName(name), { "aria-hidden": true, ...props });
}
