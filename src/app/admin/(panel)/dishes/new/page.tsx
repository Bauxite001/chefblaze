import type { Metadata } from "next";
import { DishForm } from "@/components/admin/DishForm";
import { requireAdmin } from "@/services/admin/session";

export const metadata: Metadata = { title: "Add a dish" };

export default async function NewDishPage() {
  await requireAdmin();
  return (
    <>
      <h1>Add a dish</h1>
      <DishForm />
    </>
  );
}
