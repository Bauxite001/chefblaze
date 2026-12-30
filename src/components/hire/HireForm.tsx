"use client";

import { startTransition, useActionState, useEffect, useId, useRef } from "react";
import type { FormState } from "@/lib/validation";
import { sendEnquiry } from "@/services/enquiry";

type InputProps = { name: string; label: string; hint?: string; state: FormState; optional?: boolean } & React.InputHTMLAttributes<HTMLInputElement>;

function Input({ name, label, hint, state, optional, ...rest }: InputProps) {
  const id = useId();
  const error = state.fields?.[name];
  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        {optional && <span> (optional)</span>}
      </label>
      <input id={id} name={name} aria-invalid={error ? true : undefined} aria-describedby={[hint && `${id}-h`, error && `${id}-e`].filter(Boolean).join(" ") || undefined} {...rest} />
      {hint && (
        <p id={`${id}-h`} className="field-hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-e`} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}

export function HireForm({ kinds, chosen }: { kinds: string[]; chosen?: string }) {
  const [state, submit, pending] = useActionState(sendEnquiry, {});
  const form = useRef<HTMLFormElement>(null);
  const sent = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (state.ok) sent.current?.focus();
    else if (state.fields) form.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
  }, [state]);

  if (state.ok)
    return (
      <div ref={sent} className="sent" tabIndex={-1} role="status">
        <h2>Your message is with Chef Blaze</h2>
        <p>He&rsquo;ll reply to the contact you gave.</p>
      </div>
    );

  const messageError = state.fields?.message;
  return (
    <form
      ref={form}
      className="hire-form"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => submit(data));
      }}
    >
      <Input name="name" label="Your name" autoComplete="name" maxLength={80} state={state} />
      <Input name="contact" label="Phone or email" hint="So he can reply. A WhatsApp number is best." maxLength={120} state={state} />
      {kinds.length > 0 && (
        <fieldset>
          <legend>What&rsquo;s it for?</legend>
          {[...kinds, "Something else"].map((k) => (
            <label key={k}>
              <input type="radio" name="kind" value={k} defaultChecked={k === chosen} />
              <span>{k}</span>
            </label>
          ))}
        </fieldset>
      )}
      <Input name="event_date" label="Date" type="date" optional state={state} />
      <Input name="guests" label="How many people" inputMode="numeric" optional state={state} />
      <div className="field field-wide">
        <label htmlFor={`${id}-m`}>What do you have in mind?</label>
        <textarea id={`${id}-m`} name="message" rows={5} maxLength={1500} aria-invalid={messageError ? true : undefined} aria-describedby={messageError ? `${id}-me` : undefined} />
        {messageError && (
          <p id={`${id}-me`} className="field-error">
            {messageError}
          </p>
        )}
      </div>
      <div className="trap" aria-hidden="true">
        <label>
          Leave this empty
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="field-wide hire-send">
        <button type="submit" disabled={pending}>
          {pending ? "Sending…" : "Send to Chef Blaze"}
        </button>
        <p role="status" className="field-error">
          {pending ? "" : state.error}
        </p>
      </div>
    </form>
  );
}
