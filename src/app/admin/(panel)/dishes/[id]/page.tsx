import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DishForm } from "@/components/admin/DishForm";
import { id as idSchema } from "@/lib/validation";
import { requireAdmin } from "@/services/admin/session";

export const metadata: Metadata = { title: "Edit dish" };

export default async function EditDishPage({ params }: { params: Promise<{ id: string }> }) {
  const { db } = await requireAdmin();
  const { id } = await params;
  if (!idSchema.safeParse(id).success) notFound();
  const { data } = await db.from("dishes").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  return (
    <>
      <h1>{data.name}</h1>
      <DishForm dish={data} />
    </>
  );
}
