import type { LucideIcon } from "lucide-react";
import {
  BadgeCheck,
  Stethoscope,
  Smile,
  Brain,
  Activity,
  Salad,
  ShieldPlus,
  PillBottle,
  Venus,
  Building2,
  Hospital,
  Pill,
  MapPinned,
  Search,
  ShieldCheck,
  Plane,
  Info,
  Heart,
  FilePlus,
  BookOpen,
  ListChecks,
  Gavel,
} from "lucide-react";
import {
  PROVIDER_CATEGORIES,
  PROVIDER_CATEGORY_PLURAL_LABELS,
  PROVIDER_CATEGORY_ROUTES,
  ORGANIZATION_TYPES,
  ORGANIZATION_TYPE_PLURAL_LABELS,
  ORGANIZATION_TYPE_ROUTES,
  type ProviderCategory,
  type OrganizationType,
} from "@/lib/constants/categories";
import { NHS_BENEFITS_GUIDE_SLUG } from "@/lib/constants/pages";
import { t, type MessageKey } from "@/lib/i18n/messages";
import type { LanguageCode } from "@/lib/i18n/languages";

/** Section labels used to group the Directory dropdown / mobile sheet. */
export type NavGroup = "Practitioners" | "Specialists" | "Places" | "Abroad";

/** Display order of directory groups. */
export const DIRECTORY_NAV_GROUPS: NavGroup[] = [
  "Practitioners",
  "Specialists",
  "Places",
  "Abroad",
];

export interface NavItem {
  label: string;
  href: string;
  description: string;
  icon: LucideIcon;
  /**
   * Message-dictionary key for the translated label. Only set on items
   * whose label is plain UI chrome (utility/member nav) — provider/
   * organization category items derive their label from
   * PROVIDER_CATEGORY_PLURAL_LABELS/ORGANIZATION_TYPE_PLURAL_LABELS instead,
   * which aren't yet part of the translation dictionary, so they have no
   * labelKey and always render in English for now.
   */
  labelKey?: MessageKey;
  /** Optional section the item belongs to (directory nav only). */
  group?: NavGroup;
}

/** Resolves a nav item's display label for the given language, falling back to its English `label` if it has no `labelKey`. */
export function resolveNavLabel(item: NavItem, language: LanguageCode): string {
  return item.labelKey ? t(item.labelKey, language) : item.label;
}

const PROVIDER_CATEGORY_ICONS: Record<ProviderCategory, LucideIcon> = {
  doctor: Stethoscope,
  dentist: Smile,
  psychologist: Brain,
  physiotherapist: Activity,
  dietitian: Salad,
};

const ORGANIZATION_TYPE_ICONS: Record<OrganizationType, LucideIcon> = {
  clinic: Building2,
  hospital: Hospital,
  pharmacy: Pill,
};

export const PROVIDER_NAV_ITEMS: NavItem[] = PROVIDER_CATEGORIES.map(
  (category) => ({
    label: PROVIDER_CATEGORY_PLURAL_LABELS[category],
    href: `/${PROVIDER_CATEGORY_ROUTES[category]}`,
    description: `Find Turkish-speaking ${PROVIDER_CATEGORY_PLURAL_LABELS[category].toLowerCase()} near you`,
    icon: PROVIDER_CATEGORY_ICONS[category],
    group: "Practitioners" as const,
  }),
);

export const ORGANIZATION_NAV_ITEMS: NavItem[] = ORGANIZATION_TYPES.map(
  (type) => ({
    label: ORGANIZATION_TYPE_PLURAL_LABELS[type],
    href: `/${ORGANIZATION_TYPE_ROUTES[type]}`,
    description: `Browse ${ORGANIZATION_TYPE_PLURAL_LABELS[type].toLowerCase()} across the UK`,
    icon: ORGANIZATION_TYPE_ICONS[type],
    group: "Places" as const,
  }),
);

export const NHS_DOCTORS_NAV_ITEM: NavItem = {
  label: "NHS Doctors",
  href: "/nhs-doctors",
  description: "Doctors accepting NHS patients",
  icon: ShieldPlus,
  group: "Specialists",
};

export const PSYCHIATRISTS_NAV_ITEM: NavItem = {
  label: "Psychiatrists",
  href: "/psychiatrists",
  description: "Doctors specialising in psychiatry",
  icon: PillBottle,
  group: "Specialists",
};

export const GYNAECOLOGISTS_NAV_ITEM: NavItem = {
  label: "Gynaecologists",
  href: "/gynaecologists",
  description: "Doctors specialising in gynaecology",
  icon: Venus,
  group: "Specialists",
};

export const TURKEY_REFERRALS_NAV_ITEM: NavItem = {
  label: "Recommended in Turkey",
  labelKey: "nav_turkey_referrals",
  href: "/turkey-doctors",
  description:
    "Doctors, dentists and clinics in Turkey recommended for treatment trips",
  icon: Plane,
  group: "Abroad",
};

export const DIRECTORY_NAV_ITEMS: NavItem[] = [
  ...PROVIDER_NAV_ITEMS,
  NHS_DOCTORS_NAV_ITEM,
  PSYCHIATRISTS_NAV_ITEM,
  GYNAECOLOGISTS_NAV_ITEM,
  ...ORGANIZATION_NAV_ITEMS,
  TURKEY_REFERRALS_NAV_ITEM,
];

/** Linked from the footer only: a reference page, not a section of the directory. */
export const NHS_BENEFITS_GUIDE_NAV_ITEM: NavItem = {
  label: "NHS Benefits Guide",
  labelKey: "nav_nhs_benefits_guide",
  href: `/pages/${NHS_BENEFITS_GUIDE_SLUG}`,
  description:
    "How to benefit from NHS insurance and health services in the UK",
  icon: BookOpen,
};

export const UTILITY_NAV_ITEMS: NavItem[] = [
  {
    label: "Map",
    labelKey: "nav_map",
    href: "/map",
    description: "Explore providers on an interactive map",
    icon: MapPinned,
  },
  {
    label: "Search",
    labelKey: "nav_search",
    href: "/search",
    description: "Search the whole network",
    icon: Search,
  },
  {
    label: "Insurance",
    labelKey: "nav_insurance",
    href: "/insurance",
    description: "Insurers accepted across the network",
    icon: ShieldCheck,
  },
  {
    label: "About",
    labelKey: "nav_about",
    href: "/about",
    description: "About Turkish Health UK",
    icon: Info,
  },
];

/** Clerk-gated member features — kept separate from UTILITY_NAV_ITEMS since
 * these require signing in, not just content categories. */
export const MEMBER_NAV_ITEMS: NavItem[] = [
  {
    label: "Favorites",
    labelKey: "nav_favorites",
    href: "/favorites",
    description: "Providers and organizations you've saved",
    icon: Heart,
  },
  {
    label: "Suggest a listing",
    labelKey: "nav_suggest_listing",
    href: "/suggest",
    description: "Suggest a doctor, clinic or organization to add",
    icon: FilePlus,
  },
  {
    label: "My listings",
    labelKey: "nav_my_listings",
    href: "/my-listings",
    description: "Listings you've claimed and can manage",
    icon: BadgeCheck,
  },
  {
    label: "My submissions",
    labelKey: "nav_my_submissions",
    href: "/my-submissions",
    description: "Reviews and listing suggestions you've submitted",
    icon: ListChecks,
  },
];

/** Admin-only — rendered conditionally in UserMenu, not in any of the
 * public nav arrays above. */
export const MODERATION_QUEUE_NAV_ITEM: NavItem = {
  label: "Moderation queue",
  labelKey: "nav_moderation_queue",
  href: "/admin/queue",
  description: "Pending reviews and suggested listings to approve or reject",
  icon: Gavel,
};

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  {
    label: "Home",
    href: "/",
    description: "Turkish Health UK",
    icon: ShieldCheck,
  },
  ...DIRECTORY_NAV_ITEMS,
  ...UTILITY_NAV_ITEMS,
];
