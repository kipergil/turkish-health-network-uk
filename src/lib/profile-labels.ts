import type {
  ProviderCategory,
  RegistrationBody,
} from "@/lib/constants/categories";
import type { Organization } from "@/lib/schemas/organization";
import type { Provider } from "@/lib/schemas/provider";
import type { Speciality } from "@/lib/schemas/speciality";

type Bilingual = { en: string; tr: string };
type Language = "en" | "tr";

/**
 * What a practitioner of a speciality is called. Only specialities with an
 * everyday noun are listed ("gynaecologist"); the rest fall back to the
 * category ("doctor"), which is always true even if less specific.
 */
const ROLE_BY_SPECIALITY: Record<string, Bilingual> = {
  "spec-cardiology": { en: "cardiologist", tr: "kardiyolog" },
  "spec-dermatology": { en: "dermatologist", tr: "dermatolog" },
  "spec-endocrinology": { en: "endocrinologist", tr: "endokrinolog" },
  "spec-general-practice": { en: "GP", tr: "aile hekimi (GP)" },
  "spec-general-surgery": { en: "general surgeon", tr: "genel cerrah" },
  "spec-gynaecology": { en: "gynaecologist", tr: "jinekolog" },
  "spec-neurosurgery": { en: "neurosurgeon", tr: "beyin cerrahı" },
  "spec-paediatrics": { en: "paediatrician", tr: "çocuk doktoru" },
  "spec-psychiatry": { en: "psychiatrist", tr: "psikiyatrist" },
  "spec-orthopaedics": { en: "orthopaedic doctor", tr: "ortopedi hekimi" },
  "spec-ent": { en: "ENT specialist", tr: "KBB uzmanı" },
  "spec-orthodontics": { en: "orthodontist", tr: "ortodontist" },
};

const ROLE_BY_CATEGORY: Record<ProviderCategory, Bilingual> = {
  doctor: { en: "doctor", tr: "doktor" },
  dentist: { en: "dentist", tr: "diş hekimi" },
  psychologist: { en: "psychologist", tr: "psikolog" },
  physiotherapist: { en: "physiotherapist", tr: "fizyoterapist" },
  dietitian: { en: "dietitian", tr: "diyetisyen" },
};

/** Whether a provider's speciality has its own noun ("cardiologist") rather than just the category's. */
export function hasSpecificRole(
  provider: Pick<Provider, "specialityIds">,
): boolean {
  return provider.specialityIds.some((id) => id in ROLE_BY_SPECIALITY);
}

/** Lower-case role noun for a provider, e.g. "gynaecologist" or "dentist". */
export function practitionerRole(
  provider: Pick<Provider, "category" | "specialityIds">,
  language: Language = "en",
): string {
  for (const id of provider.specialityIds) {
    const role = ROLE_BY_SPECIALITY[id];
    if (role) return role[language];
  }
  return ROLE_BY_CATEGORY[provider.category][language];
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "London N17" — city plus the outward half of the postcode. */
export function areaLabel(address: Organization["address"]): string {
  const outward = address.postcode.trim().split(/\s+/)[0];
  return outward ? `${address.city} ${outward}` : address.city;
}

export function formatAddress(address: Organization["address"]): string {
  return [address.line1, address.line2, `${address.city} ${address.postcode}`]
    .filter(Boolean)
    .join(", ");
}

/**
 * The one-line description under a provider's name:
 * "Turkish-speaking gynaecologist in London N17".
 */
export function providerTagline(
  provider: Pick<Provider, "category" | "specialityIds" | "turkishSpeaking">,
  primaryOrganization: Organization | undefined,
  language: Language = "en",
): string {
  const role = practitionerRole(provider, language);
  const area = primaryOrganization
    ? areaLabel(primaryOrganization.address)
    : null;
  if (language === "tr") {
    const lead = provider.turkishSpeaking ? `Türkçe konuşan ${role}` : role;
    return capitalize(area ? `${lead} · ${area}` : lead);
  }
  const lead = provider.turkishSpeaking ? `Turkish-speaking ${role}` : role;
  return capitalize(area ? `${lead} in ${area}` : lead);
}

export function providerDisplayName(
  provider: Pick<Provider, "title" | "name">,
): string {
  return `${provider.title} ${provider.name}`;
}

/** Registration numbers are stored as "GMC-7708921"; the public form is the bare number. */
export function bareRegistrationNumber(value: string): string {
  return value.replace(/^[A-Za-z]+-/, "");
}

/**
 * Where the public can check a registration. The GMC has a stable page per
 * doctor; the other regulators only offer a search form, so those link to
 * the form. Bodies without a reliable public URL are left out on purpose.
 */
export function registerCheckUrl(
  body: RegistrationBody,
  registrationNumber: string | undefined,
): string | null {
  const bare = registrationNumber
    ? bareRegistrationNumber(registrationNumber)
    : "";
  switch (body) {
    case "GMC":
      return /^\d{6,8}$/.test(bare)
        ? `https://www.gmc-uk.org/registrants/${bare}`
        : "https://www.gmc-uk.org/registration-and-licensing/the-medical-register";
    case "GDC":
      return "https://olr.gdc-uk.org/SearchRegister";
    case "HCPC":
      return "https://www.hcpc-uk.org/check-the-register/";
    case "NMC":
      return "https://www.nmc.org.uk/registration/search-the-register/";
    case "BACP":
      return "https://www.bacp.co.uk/search/Register";
    default:
      return null;
  }
}

export function specialityNames(specialities: readonly Speciality[]): string {
  return specialities.map((speciality) => speciality.name).join(", ");
}
