import type { Metadata } from "next";
import { Checkbox, Field } from "@/components/admin/Form";
import { ListEditor } from "@/components/admin/ListEditor";
import { deleteFaq, saveFaq } from "@/services/admin/actions";
import { requireAdmin } from "@/services/admin/session";

export const metadata: Metadata = { title: "Questions" };

export default async function QuestionsPage() {
  const { db } = await requireAdmin();
  const { data, error } = await db.from("faqs").select("*").order("sort_order");
  if (error) throw new Error("Could not load questions");
  return (
    <ListEditor
      title="Questions"
      intro="What people ask before they book. Answering here saves you typing the same reply."
      addTitle="Add a question"
      addLabel="Add question"
      rows={data}
      nameOf={(f) => f.question}
      save={saveFaq}
      remove={deleteFaq}
      fields={(f, position) => (
        <>
          <Field name="question" label="Question" defaultValue={f?.question} maxLength={160} />
          <Field name="answer" label="Answer" multiline defaultValue={f?.answer} maxLength={1000} />
          <Checkbox name="is_published" label="Show on the website" defaultChecked={f?.is_published ?? true} />
          <Field name="sort_order" label="Position" hint="Lower numbers come first." inputMode="numeric" defaultValue={f?.sort_order ?? position} />
        </>
      )}
    />
  );
}
