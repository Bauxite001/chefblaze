"use client";

import { signIn } from "@/services/admin/actions";
import { AdminForm, Field } from "./Form";

export function LoginForm() {
  return (
    <AdminForm action={signIn} submitLabel="Sign in">
      <Field name="email" label="Email" type="email" autoComplete="username" />
      <Field name="password" label="Password" type="password" autoComplete="current-password" />
    </AdminForm>
  );
}
