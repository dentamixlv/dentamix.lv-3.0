import React from 'react';
import {
  Activity,
  Award,
  BadgeCheck,
  BookOpen,
  Bookmark,
  Briefcase,
  Building,
  Building2,
  Calendar,
  CalendarDays,
  Camera,
  Check,
  CheckCircle,
  CheckCircle2,
  ClipboardList,
  Clock,
  Compass,
  FileText,
  Film,
  Globe,
  GraduationCap,
  Heart,
  Info,
  Languages,
  Mail,
  Map,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Play,
  Shield,
  ShieldCheck,
  Smile,
  Sparkles,
  Star,
  Stethoscope,
  ThumbsUp,
  User,
  UserCheck,
  Users,
  Video,
  type LucideProps,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<LucideProps>> = {
  Activity,
  Award,
  BadgeCheck,
  BookOpen,
  Bookmark,
  Briefcase,
  Building,
  Building2,
  Calendar,
  CalendarDays,
  Camera,
  Check,
  CheckCircle,
  CheckCircle2,
  ClipboardList,
  Clock,
  Compass,
  FileText,
  Film,
  Globe,
  GraduationCap,
  Heart,
  Info,
  Languages,
  Mail,
  Map,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Play,
  Shield,
  ShieldCheck,
  Smile,
  Sparkles,
  Star,
  Stethoscope,
  ThumbsUp,
  User,
  UserCheck,
  Users,
  Video,
};

function toPascalCase(str: string): string {
  return str
    .trim()
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

export function getLucideIcon(
  name?: string | null,
  fallback: keyof typeof ICON_MAP = 'Award'
): React.ComponentType<LucideProps> {
  if (!name) return ICON_MAP[fallback];
  const trimmed = name.trim();
  const pascal = toPascalCase(trimmed);
  const lowerCamel = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
  return (
    ICON_MAP[trimmed] ||
    ICON_MAP[pascal] ||
    ICON_MAP[lowerCamel] ||
    ICON_MAP[fallback]
  );
}
