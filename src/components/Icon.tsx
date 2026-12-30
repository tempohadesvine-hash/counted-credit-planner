import {
  Ambulance,
  BadgeCheck,
  Briefcase,
  Bug,
  ClipboardCheck,
  ClipboardList,
  Cloud,
  Dumbbell,
  GraduationCap,
  HardHat,
  HeartPulse,
  ListChecks,
  Navigation,
  Network,
  Plane,
  Radar,
  Router,
  ShieldCheck,
  Stethoscope,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import type { IconName } from "../data/credits";

const ICONS: Record<IconName, LucideIcon> = {
  plane: Plane,
  navigation: Navigation,
  radar: Radar,
  "shield-check": ShieldCheck,
  network: Network,
  router: Router,
  bug: Bug,
  cloud: Cloud,
  "clipboard-list": ClipboardList,
  "clipboard-check": ClipboardCheck,
  "badge-check": BadgeCheck,
  "list-checks": ListChecks,
  users: UsersRound,
  dumbbell: Dumbbell,
  ambulance: Ambulance,
  "heart-pulse": HeartPulse,
  "hard-hat": HardHat,
  stethoscope: Stethoscope,
  briefcase: Briefcase,
  "graduation-cap": GraduationCap,
};

interface IconProps {
  name: IconName;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export function Icon({ name, size = 20, strokeWidth = 1.9, className }: IconProps) {
  const Glyph = ICONS[name];
  return (
    <Glyph
      size={size}
      strokeWidth={strokeWidth}
      className={className}
      aria-hidden="true"
      focusable="false"
    />
  );
}
