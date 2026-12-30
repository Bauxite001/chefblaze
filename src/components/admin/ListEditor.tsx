import type { FormState } from "@/lib/validation";
import { AdminForm, DeleteButton } from "./Form";

type Row = { id: string; is_published: boolean; sort_order: number };
type Props<T extends Row> = {
  title: string;
  intro: string;
  addTitle: string;
  addLabel: string;
  rows: T[];
  nameOf: (row: T) => string;
  save: (state: FormState, form: FormData) => Promise<FormState>;
  remove: (form: FormData) => Promise<void>;
  fields: (row: T | undefined, position: number) => React.ReactNode;
};

/** One page of the dashboard: a form to add, then each entry, ready to open and edit. */
export function ListEditor<T extends Row>({ title, intro, addTitle, addLabel, rows, nameOf, save, remove, fields }: Props<T>) {
  return (
    <>
      <h1>{title}</h1>
      <p>{intro}</p>
      <section className="admin-block">
        <h2>{addTitle}</h2>
        <AdminForm action={save} submitLabel={addLabel} resetOnSuccess>
          {fields(undefined, rows.length)}
        </AdminForm>
      </section>
      {rows.map((row) => (
        <details key={row.id} className="admin-row">
          <summary>
            {nameOf(row)}
            {!row.is_published && <span className="admin-hint">Hidden</span>}
          </summary>
          <AdminForm action={save} submitLabel="Save">
            <input type="hidden" name="id" value={row.id} />
            {fields(row, row.sort_order)}
          </AdminForm>
          <DeleteButton action={remove} id={row.id} what={nameOf(row)} />
        </details>
      ))}
    </>
  );
}
