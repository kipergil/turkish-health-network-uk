/**
 * Idempotently creates the Flows this app needs on a live Directus instance:
 * the admin-notification emails, and the one that keeps each record's
 * `profileScore` up to date. Safe to re-run: skips any flow whose name
 * already exists.
 *
 * Requires the instance's email transport to be configured (EMAIL_TRANSPORT=
 * smtp and the EMAIL_SMTP_* env vars) for the "Send Email" operations to
 * actually deliver — that's an instance-level setting, not something a Flow
 * can configure itself.
 *
 * Usage:
 *   npx tsx --env-file=.env.local scripts/directus/apply-flows.ts
 */
import {
  createDirectus,
  createFlow,
  createOperation,
  readFlows,
  rest,
  staticToken,
  updateFlow,
} from "@directus/sdk";

const DIRECTUS_URL = process.env.DIRECTUS_URL;
const DIRECTUS_TOKEN = process.env.DIRECTUS_TOKEN;
const ADMIN_EMAIL = process.env.ADMIN_NOTIFICATION_EMAIL ?? "kipergil@gmail.com";

if (!DIRECTUS_URL || !DIRECTUS_TOKEN) {
  throw new Error(
    "DIRECTUS_URL and DIRECTUS_TOKEN must be set (see .env.example).",
  );
}

const directus = createDirectus(DIRECTUS_URL)
  .with(rest())
  .with(staticToken(DIRECTUS_TOKEN));

interface FlowDef {
  name: string;
  description: string;
  icon: string;
  collection: string;
  subject: string;
  body: string;
}

const adminUrl = (collection: string) =>
  `${DIRECTUS_URL!.replace(/\/$/, "")}/admin/content/${collection}/{{$trigger.key}}`;

const flows: FlowDef[] = [
  {
    name: "Notify admin — new listing suggestion",
    description:
      "Emails the admin when a member submits a new listing suggestion (Suggest a listing).",
    icon: "mail",
    collection: "listing_suggestions",
    subject: "New listing suggestion: {{$trigger.payload.name}}",
    body: `
      <p>A new listing suggestion was submitted on Turkish Health UK.</p>
      <ul>
        <li><strong>Kind:</strong> {{$trigger.payload.kind}}</li>
        <li><strong>Name:</strong> {{$trigger.payload.name}}</li>
        <li><strong>Category:</strong> {{$trigger.payload.categoryText}}</li>
        <li><strong>City:</strong> {{$trigger.payload.city}}</li>
        <li><strong>Phone:</strong> {{$trigger.payload.phone}}</li>
        <li><strong>Website:</strong> {{$trigger.payload.website}}</li>
        <li><strong>Notes:</strong> {{$trigger.payload.notes}}</li>
        <li><strong>Submitted by user:</strong> {{$trigger.payload.submittedByUserId}}</li>
      </ul>
      <p><a href="${adminUrl("listing_suggestions")}">Review in Directus</a></p>
    `.trim(),
  },
  {
    name: "Notify admin — new review",
    description:
      "Emails the admin when a member submits a new review, so it can be moderated before it goes live.",
    icon: "mail",
    collection: "reviews",
    subject: "New review submitted ({{$trigger.payload.subjectKind}})",
    body: `
      <p>A new review was submitted on Turkish Health UK and is pending moderation.</p>
      <ul>
        <li><strong>Subject kind:</strong> {{$trigger.payload.subjectKind}}</li>
        <li><strong>Subject id:</strong> {{$trigger.payload.subjectId}}</li>
        <li><strong>Rating:</strong> {{$trigger.payload.rating}} / 5</li>
        <li><strong>Comment:</strong> {{$trigger.payload.comment}}</li>
        <li><strong>Author user:</strong> {{$trigger.payload.authorUserId}}</li>
      </ul>
      <p><a href="${adminUrl("reviews")}">Review in Directus</a></p>
    `.trim(),
  },
  {
    name: "Notify admin — new change request",
    description:
      "Emails the admin when a visitor reports that a listing needs updating or removing.",
    icon: "mail",
    collection: "change_requests",
    subject:
      "Change request ({{$trigger.payload.action}}): {{$trigger.payload.subjectKind}} {{$trigger.payload.subjectId}}",
    body: `
      <p>A visitor reported an issue with a listing on Turkish Health UK.</p>
      <ul>
        <li><strong>Action requested:</strong> {{$trigger.payload.action}}</li>
        <li><strong>Subject:</strong> {{$trigger.payload.subjectKind}} — {{$trigger.payload.subjectId}}</li>
        <li><strong>Reason:</strong> {{$trigger.payload.reason}}</li>
        <li><strong>Reporter name:</strong> {{$trigger.payload.reporterName}}</li>
        <li><strong>Reporter email:</strong> {{$trigger.payload.reporterEmail}}</li>
      </ul>
      <p><a href="${adminUrl("change_requests")}">Review in Directus</a></p>
    `.trim(),
  },
  {
    name: "Notify admin — new ownership claim",
    description:
      "Emails the admin when a member asks to manage a listing, so the claim can be checked.",
    icon: "mail",
    collection: "ownership_claims",
    subject: "Ownership claim: {{$trigger.payload.subjectName}}",
    body: `
      <p>Someone asked to manage a listing on Turkish Health UK.</p>
      <ul>
        <li><strong>Listing:</strong> {{$trigger.payload.subjectName}} ({{$trigger.payload.subjectKind}} — {{$trigger.payload.subjectId}})</li>
        <li><strong>Relationship:</strong> {{$trigger.payload.relationship}}</li>
        <li><strong>Contact email:</strong> {{$trigger.payload.contactEmail}}</li>
        <li><strong>Contact phone:</strong> {{$trigger.payload.contactPhone}}</li>
        <li><strong>How to confirm:</strong> {{$trigger.payload.evidence}}</li>
      </ul>
      <p><a href="https://www.turkish-health-uk.xyz/admin/queue">Review in the moderation queue</a></p>
    `.trim(),
  },
  {
    name: "Notify admin — listing edited by owner",
    description:
      "Emails the admin each time an owner saves a change to their listing (changes go live without review).",
    icon: "mail",
    collection: "owner_edits",
    subject: "Listing edited by owner: {{$trigger.payload.subjectName}}",
    body: `
      <p>An owner changed their listing on Turkish Health UK. The change is already live.</p>
      <p><strong>Listing:</strong> <a href="{{$trigger.payload.profileUrl}}">{{$trigger.payload.subjectName}}</a><br/>
      <strong>Owner:</strong> {{$trigger.payload.ownerEmail}}<br/>
      <strong>Verified mark removed by this edit:</strong> {{$trigger.payload.verifiedRemoved}}</p>
      <p><strong>What changed (old → new):</strong></p>
      {{$trigger.payload.summary}}
      <p>The full history is in Directus under <em>owner_edits</em>.</p>
    `.trim(),
  },
];

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.turkish-health-uk.xyz"
).replace(/\/$/, "");
const SCORE_FLOW_NAME = "Turkish Health UK — recalculate profile scores";

/**
 * The site owns the scoring rules (src/lib/profile-score.ts), so rather than
 * repeat them inside Directus this flow just tells the site a record
 * changed; the site recalculates and writes `profileScore` back.
 */
async function ensureScoreFlow(existingNames: Set<string | null>) {
  if (existingNames.has(SCORE_FLOW_NAME)) {
    console.log(`= "${SCORE_FLOW_NAME}" already exists, skipping`);
    return;
  }

  const flow = await directus.request(
    createFlow({
      name: SCORE_FLOW_NAME,
      icon: "leaderboard",
      description:
        "After a provider, organization or Turkey referral is created or edited, asks the site to recalculate every record's profileScore.",
      status: "active",
      trigger: "event",
      accountability: "all",
      options: {
        type: "action",
        scope: ["items.create", "items.update"],
        collections: ["providers", "organizations", "turkey_referrals"],
      },
    }),
  );
  const operation = await directus.request(
    createOperation({
      name: "Ask the site to recalculate",
      key: "recalculate_scores",
      type: "request",
      position_x: 19,
      position_y: 1,
      flow: flow.id,
      options: {
        method: "POST",
        url: `${SITE_URL}/api/profile-scores/sync`,
      },
    }),
  );
  await directus.request(updateFlow(flow.id, { operation: operation.id }));
  console.log(`+ created "${SCORE_FLOW_NAME}"`);
}

const APPROVED_FLOW_NAME = "Notify owner — ownership claim approved";

/**
 * Tells the claimant their claim was approved. Triggered by the update
 * rather than sent by the site, so approving a claim directly in Directus
 * sends the email too. The update only carries the fields that changed, so
 * the claim is read back for the address to write to.
 */
async function ensureApprovedFlow(existingNames: Set<string | null>) {
  if (existingNames.has(APPROVED_FLOW_NAME)) {
    console.log(`= "${APPROVED_FLOW_NAME}" already exists, skipping`);
    return;
  }

  const flow = await directus.request(
    createFlow({
      name: APPROVED_FLOW_NAME,
      icon: "mail",
      description:
        "Emails the claimant when their claim to manage a listing is approved.",
      status: "active",
      trigger: "event",
      accountability: "all",
      options: {
        type: "action",
        scope: ["items.update"],
        collections: ["ownership_claims"],
      },
    }),
  );
  // Created last-to-first, each pointing at the one that follows it.
  const mail = await directus.request(
    createOperation({
      name: "Email the owner",
      key: "send_owner_email",
      type: "mail",
      position_x: 55,
      position_y: 1,
      flow: flow.id,
      options: {
        to: ["{{read_claim.contactEmail}}"],
        subject:
          "Your listing claim was approved / Sahiplik talebiniz onaylandı — Turkish Health UK",
        type: "wysiwyg",
        body: `
          <p>Hello,</p>
          <p>Your claim for <strong>{{read_claim.subjectName}}</strong> on Turkish Health UK has been approved. You can now keep the listing up to date yourself — name, photo, description, specialities, contact details and more.</p>
          <p><a href="${SITE_URL}/my-listings">Manage your listing</a></p>
          <p>Sign in with the same account you used to send the claim.</p>
          <hr/>
          <p>Merhaba,</p>
          <p>Turkish Health UK üzerindeki <strong>{{read_claim.subjectName}}</strong> kaydı için sahiplik talebiniz onaylandı. Artık kaydınızı kendiniz güncel tutabilirsiniz: isim, fotoğraf, tanıtım yazısı, uzmanlık, iletişim bilgileri ve daha fazlası.</p>
          <p><a href="${SITE_URL}/my-listings">Kaydınızı yönetin</a></p>
          <p>Talebi gönderirken kullandığınız hesapla giriş yapın.</p>
        `.trim(),
      },
    }),
  );
  const condition = await directus.request(
    createOperation({
      name: "Was it just approved?",
      key: "is_approved",
      type: "condition",
      position_x: 37,
      position_y: 1,
      flow: flow.id,
      resolve: mail.id,
      options: {
        filter: { $trigger: { payload: { status: { _eq: "approved" } } } },
      },
    }),
  );
  const read = await directus.request(
    createOperation({
      name: "Read the claim",
      key: "read_claim",
      type: "item-read",
      position_x: 19,
      position_y: 1,
      flow: flow.id,
      resolve: condition.id,
      options: {
        collection: "ownership_claims",
        key: "{{$trigger.keys[0]}}",
        permissions: "$full",
        query: { fields: ["status", "contactEmail", "subjectName"] },
      },
    }),
  );
  await directus.request(updateFlow(flow.id, { operation: read.id }));
  console.log(`+ created "${APPROVED_FLOW_NAME}"`);
}

const RELEASED_FLOW_NAME = "Notify admin — ownership given up";

/**
 * Tells the admin when a member steps back from a listing: `released` (an
 * owner gave up a listing they managed) or `withdrawn` (a claim cancelled
 * before review). Same shape as the approval flow above.
 */
async function ensureReleasedFlow(existingNames: Set<string | null>) {
  if (existingNames.has(RELEASED_FLOW_NAME)) {
    console.log(`= "${RELEASED_FLOW_NAME}" already exists, skipping`);
    return;
  }

  const flow = await directus.request(
    createFlow({
      name: RELEASED_FLOW_NAME,
      icon: "mail",
      description:
        "Emails the admin when a member gives up a listing they managed, or withdraws a claim before it was reviewed.",
      status: "active",
      trigger: "event",
      accountability: "all",
      options: {
        type: "action",
        scope: ["items.update"],
        collections: ["ownership_claims"],
      },
    }),
  );
  const mail = await directus.request(
    createOperation({
      name: "Send email to admin",
      key: "send_admin_email",
      type: "mail",
      position_x: 55,
      position_y: 1,
      flow: flow.id,
      options: {
        to: [ADMIN_EMAIL],
        subject: "Ownership {{read_claim.status}}: {{read_claim.subjectName}}",
        type: "wysiwyg",
        body: `
          <p>A member stepped back from a listing on Turkish Health UK.</p>
          <ul>
            <li><strong>Listing:</strong> {{read_claim.subjectName}} ({{read_claim.subjectKind}} — {{read_claim.subjectId}})</li>
            <li><strong>What happened:</strong> {{read_claim.status}}</li>
            <li><strong>Member:</strong> {{read_claim.contactEmail}}</li>
            <li><strong>Relationship they gave:</strong> {{read_claim.relationship}}</li>
          </ul>
          <p><em>released</em> means they managed the listing and gave it up: they can no longer edit it, and their earlier changes stay on it. <em>withdrawn</em> means they cancelled a claim before it was reviewed.</p>
          <p>The listing can now be claimed by someone else. Nothing needs doing unless you want to check the listing: <a href="${SITE_URL}/admin/queue">moderation queue</a>.</p>
        `.trim(),
      },
    }),
  );
  const condition = await directus.request(
    createOperation({
      name: "Did the member step back?",
      key: "is_released",
      type: "condition",
      position_x: 37,
      position_y: 1,
      flow: flow.id,
      resolve: mail.id,
      options: {
        filter: {
          $trigger: {
            payload: { status: { _in: ["released", "withdrawn"] } },
          },
        },
      },
    }),
  );
  const read = await directus.request(
    createOperation({
      name: "Read the claim",
      key: "read_claim",
      type: "item-read",
      position_x: 19,
      position_y: 1,
      flow: flow.id,
      resolve: condition.id,
      options: {
        collection: "ownership_claims",
        key: "{{$trigger.keys[0]}}",
        permissions: "$full",
        query: {
          fields: [
            "status",
            "subjectName",
            "subjectKind",
            "subjectId",
            "contactEmail",
            "relationship",
          ],
        },
      },
    }),
  );
  await directus.request(updateFlow(flow.id, { operation: read.id }));
  console.log(`+ created "${RELEASED_FLOW_NAME}"`);
}

async function main() {
  const existing = await directus.request(readFlows());
  const existingNames = new Set(existing.map((f) => f.name));

  await ensureScoreFlow(existingNames);
  await ensureApprovedFlow(existingNames);
  await ensureReleasedFlow(existingNames);

  for (const def of flows) {
    if (existingNames.has(def.name)) {
      console.log(`= "${def.name}" already exists, skipping`);
      continue;
    }

    const flow = await directus.request(
      createFlow({
        name: def.name,
        icon: def.icon,
        description: def.description,
        status: "active",
        trigger: "event",
        accountability: "all",
        options: {
          type: "action",
          scope: ["items.create"],
          collections: [def.collection],
        },
      }),
    );

    const operation = await directus.request(
      createOperation({
        name: "Send email to admin",
        key: "send_admin_email",
        type: "mail",
        position_x: 19,
        position_y: 1,
        flow: flow.id,
        options: {
          to: [ADMIN_EMAIL],
          subject: def.subject,
          type: "wysiwyg",
          body: def.body,
        },
      }),
    );

    await directus.request(
      updateFlow(flow.id, { operation: operation.id }),
    );

    console.log(`+ created "${def.name}" (trigger: ${def.collection}.items.create)`);
  }

  console.log("Flow apply complete.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
