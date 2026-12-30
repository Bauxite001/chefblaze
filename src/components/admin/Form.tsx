"use client";

import { createContext, startTransition, useActionState, useContext, useEffect, useId, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/lib/validation";

type Action = (state: FormState, form: FormData) => Promise<FormState>;
const FormContext = createContext<{ state: FormState; prefix: string }>({ state: {}, prefix: "" });

/**
 * Keeps what was typed when something needs correcting, and empties itself after
 * adding a new item (`resetOnSuccess`).
 */
export function AdminForm({ action, submitLabel, resetOnSuccess, children }: { action: Action; submitLabel: string; resetOnSuccess?: boolean; children: React.ReactNode }) {
  const [round, setRound] = useState(0);
  const [done, setDone] = useState<string>();
  return (
    <InnerForm key={round} action={action} submitLabel={submitLabel} done={done} onDone={resetOnSuccess ? (message) => (setDone(message), setRound((n) => n + 1)) : undefined}>
      {children}
    </InnerForm>
  );
}

function InnerForm({ action, submitLabel, done, onDone, children }: { action: Action; submitLabel: string; done?: string; onDone?: (message: string) => void; children: React.ReactNode }) {
  const [state, submit, pending] = useActionState(action, {});
  const prefix = useId();
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) onDone?.(state.ok);
    else if (state.fields) form.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
    // Only a new result should trigger this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <FormContext.Provider value={{ state, prefix }}>
      <form
        ref={form}
        className="admin-form"
        noValidate
        onSubmit={(e) => {
          // Submitting by hand stops React from clearing the fields when there is an error.
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          startTransition(() => submit(data));
        }}
      >
        {children}
        <div className="admin-form-foot">
          <button type="submit" className="button button-main" disabled={pending}>
            {pending ? "Saving…" : submitLabel}
          </button>
          <p role="status" className={state.error ? "admin-error" : undefined}>
            {pending ? "" : (state.error ?? state.ok ?? done ?? "")}
          </p>
        </div>
      </form>
    </FormContext.Provider>
  );
}

type FieldProps = { name: string; label: string; hint?: string; defaultValue?: string | number | null; multiline?: boolean; rows?: number } & Pick<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "inputMode" | "autoComplete" | "maxLength"
>;

export function Field({ name, label, hint, multiline, rows = 4, defaultValue, ...rest }: FieldProps) {
  const { state, prefix } = useContext(FormContext);
  const id = `${prefix}-${name}`;
  const error = state.fields?.[name];
  const shared = {
    id,
    name,
    defaultValue: defaultValue ?? "",
    "aria-invalid": error ? true : undefined,
    "aria-describedby": [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined,
  };
  return (
    <div className="admin-field">
      <label htmlFor={id}>{label}</label>
      {hint && (
        <p id={`${id}-hint`} className="admin-hint">
          {hint}
        </p>
      )}
      {multiline ? <textarea rows={rows} maxLength={rest.maxLength} {...shared} /> : <input {...rest} {...shared} />}
      {error && (
        <p id={`${id}-error`} className="admin-error">
          {error}
        </p>
      )}
    </div>
  );
}

export function Select({ name, label, defaultValue, options }: { name: string; label: string; defaultValue?: string | null; options: { value: string; label: string }[] }) {
  const { prefix } = useContext(FormContext);
  const id = `${prefix}-${name}`;
  return (
    <div className="admin-field">
      <label htmlFor={id}>{label}</label>
      <select id={id} name={name} defaultValue={defaultValue ?? ""}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function Checkbox({ name, label, hint, defaultChecked }: { name: string; label: string; hint?: string; defaultChecked?: boolean }) {
  return (
    <label className="admin-check">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} />
      <span>
        {label}
        {hint && <span className="admin-hint">{hint}</span>}
      </span>
    </label>
  );
}

export function useFieldError(name: string) {
  return useContext(FormContext).state.fields?.[name];
}

/** Asks before deleting, using the browser's own dialog element. */
export function DeleteButton({ action, id, what }: { action: (form: FormData) => Promise<void>; id: string; what: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="admin-delete" onClick={() => dialog.current?.showModal()}>
        Delete<span className="sr-only"> {what}</span>
      </button>
      <dialog ref={dialog} className="admin-dialog" aria-label={`Delete ${what}`}>
        <p>Delete {what}? This can&rsquo;t be undone.</p>
        <form action={action}>
          <input type="hidden" name="id" value={id} />
          <button type="button" className="button button-line" onClick={() => dialog.current?.close()}>
            Keep it
          </button>
          <PendingButton className="button button-danger" label="Delete" pendingLabel="Deleting…" />
        </form>
      </dialog>
    </>
  );
}

export function PendingButton({ label, pendingLabel, ...rest }: { label: string; pendingLabel: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} {...rest}>
      {pending ? pendingLabel : label}
    </button>
  );
}
