import type { Metadata } from "next";
import Link from "next/link";
import { DeleteButton, PendingButton } from "@/components/admin/Form";
import type { DishRow } from "@/lib/database.types";
import { mediaUrl } from "@/lib/media";
import { deleteDish, setDishFlag } from "@/services/admin/actions";
import { requireAdmin } from "@/services/admin/session";

export const metadata: Metadata = { title: "Food he has cooked" };

function Toggle({ dish, field, on, off }: { dish: DishRow; field: "is_published" | "is_featured"; on: string; off: string }) {
  const value = dish[field];
  return (
    <form action={setDishFlag}>
      <input type="hidden" name="id" value={dish.id} />
      <input type="hidden" name="field" value={field} />
      <input type="hidden" name="value" value={String(!value)} />
      <PendingButton className="admin-toggle" data-on={value} aria-label={`${dish.name}: ${value ? on : off}. Change`} label={value ? on : off} pendingLabel="Saving…" />
    </form>
  );
}

export default async function DishesPage() {
  const { db } = await requireAdmin();
  const { data, error } = await db.from("dishes").select("*").order("sort_order").order("name");
  if (error) throw new Error("Could not load dishes");
  return (
    <>
      <div className="admin-head">
        <h1>Food he has cooked</h1>
        <Link href="/admin/dishes/new" className="button button-main">
          Add a dish
        </Link>
      </div>
      {data.length === 0 ? (
        <p>Nothing here yet. The first dish you add appears on the website straight away.</p>
      ) : (
        <ul className="admin-list">
          {data.map((d) => (
            <li key={d.id}>
              {/* eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail */}
              {d.image_path ? <img src={mediaUrl(d.image_path)} alt="" loading="lazy" /> : <span className="admin-no-photo">No photo</span>}
              <div className="admin-item">
                <Link href={`/admin/dishes/${d.id}`}>{d.name}</Link>
                <span>{[d.cuisine, d.occasion, d.cooked_year].filter(Boolean).join(", ")}</span>
              </div>
              <div className="admin-actions">
                <Toggle dish={d} field="is_published" on="Shown" off="Hidden" />
                <Toggle dish={d} field="is_featured" on="Signature" off="Not signature" />
                <DeleteButton action={deleteDish} id={d.id} what={d.name} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
