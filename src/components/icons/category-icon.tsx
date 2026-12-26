import type { IconType } from "react-icons";
import {
  LuBrain,
  LuCompass,
  LuCpu,
  LuDna,
  LuHistory,
  LuLeaf,
  LuOrbit,
  LuSparkles,
} from "react-icons/lu";
import type { CategoryIconKey } from "@/content/categories";

const ICONS: Record<CategoryIconKey, IconType> = {
  brain: LuBrain,
  sparkles: LuSparkles,
  compass: LuCompass,
  orbit: LuOrbit,
  dna: LuDna,
  cpu: LuCpu,
  leaf: LuLeaf,
  history: LuHistory,
};

export function CategoryIcon({
  name,
  className,
}: {
  name: CategoryIconKey;
  className?: string;
}) {
  const Icon = ICONS[name];
  return <Icon aria-hidden="true" className={className} />;
}
