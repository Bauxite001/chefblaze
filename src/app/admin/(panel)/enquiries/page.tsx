import type { Metadata } from "next";
import { DeleteButton, PendingButton } from "@/components/admin/Form";
import { whatsappDigits, whatsappLink } from "@/lib/whatsapp";
import { deleteEnquiry, setEnquiryHandled } from "@/services/admin/actions";
import { requireAdmin } from "@/services/admin/session";

export const metadata: Metadata = { title: "Enquiries" };

const day = new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeZone: "Africa/Lagos" });
const moment = new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" });

function replyLink(contact: string, name: string) {
  if (contact.includes("@")) return { href: `mailto:${encodeURIComponent(contact.trim()).replace("%40", "@")}`, label: "Reply by email" };
  const digits = whatsappDigits(contact);
  const href = digits.length >= 8 && digits.length <= 15 ? whatsappLink(digits, `Hello ${name}, this is Chef Blaze. Thank you for your message.`) : null;
  return href ? { href, label: "Reply on WhatsApp" } : null;
}

export default async function EnquiriesPage() {
  const { db } = await requireAdmin();
  const { data, error } = await db.from("enquiries").select("*").order("is_handled").order("created_at", { ascending: false }).limit(200);
  if (error) throw new Error("Could not load enquiries");
  return (
    <>
      <h1>Enquiries</h1>
      <p>People who want to hire you. New ones are at the top. Nothing is sent to your phone, so look in here regularly.</p>
      {data.length === 0 ? (
        <p>No enquiries yet. They arrive here from the Hire page.</p>
      ) : (
        <ul className="admin-enquiries">
          {data.map((e) => {
            const reply = replyLink(e.contact, e.name);
            return (
              <li key={e.id} data-handled={e.is_handled}>
                <h2>{e.name}</h2>
                <p className="admin-hint">
                  Sent {moment.format(new Date(e.created_at))}
                  {e.is_handled && ", dealt with"}
                </p>
                <dl>
                  <dt>Contact</dt>
                  <dd>{e.contact}</dd>
                  {e.kind && <dt>For</dt>}
                  {e.kind && <dd>{e.kind}</dd>}
                  {e.event_date && <dt>Date</dt>}
                  {e.event_date && <dd>{day.format(new Date(`${e.event_date}T12:00:00Z`))}</dd>}
                  {e.guests && <dt>People</dt>}
                  {e.guests && <dd>{e.guests}</dd>}
                </dl>
                <p className="admin-message">{e.message}</p>
                <div className="admin-actions">
                  {reply && (
                    <a className="button button-main" href={reply.href} target="_blank" rel="noopener noreferrer">
                      {reply.label}
                    </a>
                  )}
                  <form action={setEnquiryHandled}>
                    <input type="hidden" name="id" value={e.id} />
                    <input type="hidden" name="value" value={String(!e.is_handled)} />
                    <PendingButton className="admin-toggle" label={e.is_handled ? "Move back to new" : "Mark as dealt with"} pendingLabel="Saving…" />
                  </form>
                  <DeleteButton action={deleteEnquiry} id={e.id} what={`the enquiry from ${e.name}`} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
