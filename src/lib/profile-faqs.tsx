import type { FaqItem } from "@/components/shared/faq-list";
import { LANGUAGE_LABELS } from "@/lib/constants/languages";
import { displayPhone } from "@/lib/phone";
import {
  bareRegistrationNumber,
  formatAddress,
  providerDisplayName,
  registerCheckUrl,
} from "@/lib/profile-labels";
import type { Organization } from "@/lib/schemas/organization";
import type { Provider } from "@/lib/schemas/provider";

const linkClass = "text-primary font-medium hover:underline";

function listInWords(items: readonly string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/** "Dr Koçer" from title "Dr" and name "Zehra Koçer". */
export function shortName(provider: Pick<Provider, "title" | "name">): string {
  const parts = provider.name.trim().split(/\s+/);
  return `${provider.title} ${parts[parts.length - 1]}`;
}

/**
 * Answers to the questions people type into a search box about a named
 * practitioner, built only from what the record holds. Nothing here is
 * written by hand per profile, so it can never drift from the data.
 */
export function providerFaqs(
  provider: Provider,
  organizations: readonly Organization[],
): FaqItem[] {
  const name = providerDisplayName(provider);
  const short = shortName(provider);
  const languages = listInWords(
    provider.languagesSpoken.map((code) => LANGUAGE_LABELS[code]),
  );
  const phone = provider.contact.phone ?? organizations[0]?.contact.phone;
  const website = provider.contact.website ?? organizations[0]?.contact.website;

  const faqs: FaqItem[] = [
    {
      question: `Does ${name} speak Turkish?`,
      answer: provider.turkishSpeaking ? (
        <p>
          Yes. {name} is listed as speaking {languages}.
        </p>
      ) : (
        <p>
          {name} is not listed as Turkish-speaking. Languages recorded:{" "}
          {languages}. NHS services can arrange an interpreter free of charge if
          you ask.
        </p>
      ),
    },
    {
      question: `Is ${short} NHS or private?`,
      answer:
        provider.nhsStatus === "nhs" ? (
          <p>
            {short} is listed as seeing patients on the NHS. NHS care usually
            starts with a referral from your GP.
          </p>
        ) : provider.nhsStatus === "private" ? (
          <p>
            {short} is listed as private, so appointments are paid for directly
            or through health insurance. Check the fees, and what your insurer
            covers, before you book.
          </p>
        ) : (
          <p>
            {short} is listed as seeing both NHS and private patients. Ask which
            applies to you when you book.
          </p>
        ),
    },
    {
      question: `Where does ${short} practise?`,
      answer:
        organizations.length > 0 ? (
          <ul className="space-y-1">
            {organizations.map((organization) => (
              <li key={organization.id}>
                {organization.name}, {formatAddress(organization.address)}.
              </li>
            ))}
          </ul>
        ) : (
          <p>
            No practice address is recorded for {short} yet. Use the contact
            details on this page to ask where appointments are held.
          </p>
        ),
    },
  ];

  if (phone || website) {
    faqs.push({
      question: `How do I book an appointment with ${short}?`,
      answer: (
        <p>
          {phone ? <>Call {displayPhone(phone)}. </> : null}
          {website ? (
            <>
              {phone ? "You can also book" : "Book"} through{" "}
              <a
                href={website}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                the website
              </a>
              .{" "}
            </>
          ) : null}
          Mention that you would like a Turkish-speaking appointment if that
          matters to you.
        </p>
      ),
    });
  }

  if (provider.registrationBody && provider.registrationNumber) {
    const registerUrl = registerCheckUrl(
      provider.registrationBody,
      provider.registrationNumber,
    );
    faqs.push({
      question: `Is ${short} registered in the UK?`,
      answer: (
        <p>
          {name} is listed with {provider.registrationBody} registration number{" "}
          {bareRegistrationNumber(provider.registrationNumber)}.{" "}
          {registerUrl ? (
            <>
              You can confirm this yourself on{" "}
              <a
                href={registerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                the {provider.registrationBody} register
              </a>
              .
            </>
          ) : null}
        </p>
      ),
    });
  }

  return faqs;
}

export function organizationFaqs(organization: Organization): FaqItem[] {
  const languages = listInWords(
    organization.languagesSpoken.map((code) => LANGUAGE_LABELS[code]),
  );
  const faqs: FaqItem[] = [
    {
      question: `Where is ${organization.name}?`,
      answer: <p>{formatAddress(organization.address)}.</p>,
    },
    {
      question: `Does ${organization.name} have Turkish-speaking staff?`,
      answer: organization.turkishSpeakingStaff ? (
        <p>
          Yes, {organization.name} is listed as having Turkish-speaking staff.
          Languages recorded: {languages}. Staff change, so ask for a Turkish
          speaker when you call.
        </p>
      ) : (
        <p>
          {organization.name} is not listed as having Turkish-speaking staff.
          Languages recorded: {languages}.
        </p>
      ),
    },
    {
      question: `Is ${organization.name} NHS or private?`,
      answer:
        organization.nhsStatus === "nhs" ? (
          <p>{organization.name} is listed as an NHS service.</p>
        ) : organization.nhsStatus === "private" ? (
          <p>
            {organization.name} is listed as private. Check fees, and what your
            insurer covers, before you book.
          </p>
        ) : (
          <p>
            {organization.name} is listed as offering both NHS and private care.
            Ask which applies to you when you book.
          </p>
        ),
    },
  ];
  if (organization.contact.phone) {
    faqs.push({
      question: `How do I contact ${organization.name}?`,
      answer: <p>Call {displayPhone(organization.contact.phone)}.</p>,
    });
  }
  return faqs;
}
