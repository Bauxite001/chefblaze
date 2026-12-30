import { readFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";

/** Runs the real migration in a real Postgres (PGlite), then tries to break in as each kind of visitor. */
const ADMIN = "11111111-1111-4111-8111-111111111111";
const OTHER = "22222222-2222-4222-8222-222222222222";
type Who = { role: "anon" | "authenticated"; uid?: string };
const visitor: Who = { role: "anon" };
const stranger: Who = { role: "authenticated", uid: OTHER };
const admin: Who = { role: "authenticated", uid: ADMIN };
let db: PGlite;

const as = (who: Who, sql: string) =>
  db.transaction(async (tx) => {
    await tx.query("select set_config('request.uid', $1, true)", [who.uid ?? ""]);
    await tx.exec(`set local role ${who.role}`);
    return tx.query<Record<string, unknown>>(sql);
  });

const lists = {
  experiences: "(role, place, start_year, is_published) values ('Cook', 'Kitchen', 2020, ",
  dishes: "(slug, name, is_published) values (gen_random_uuid()::text, 'Rice', ",
  services: "(name, is_published) values ('Dinners', ",
  testimonials: "(quote, author, is_published) values ('Good', 'A', ",
  faqs: "(question, answer, is_published) values ('Q', 'A', ",
};
const enquiry = "insert into public.enquiries (name, contact, message) values ('Ada', '08031234567', 'Hello')";

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon nologin; create role authenticated nologin;
    create schema auth; create schema storage;
    grant usage on schema public, auth, storage to anon, authenticated;
    create table auth.users (id uuid primary key, email text);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.uid', true), '')::uuid $$;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
    alter table storage.objects enable row level security;
    grant all on storage.objects to anon, authenticated;
    -- Supabase grants broadly by default; the migration must hold up regardless.
    alter default privileges in schema public grant all on tables to anon, authenticated;
  `);
  await db.exec(readFileSync(path.resolve(import.meta.dirname, "../supabase/migrations/0001_schema.sql"), "utf8"));
  await db.exec(`insert into auth.users values ('${ADMIN}', 'chef@example.com'), ('${OTHER}', 'someone@example.com'); insert into public.admin_users (user_id) values ('${ADMIN}');`);
  for (const [table, values] of Object.entries(lists)) await db.exec(`insert into public.${table} ${values} true); insert into public.${table} ${values} false);`);
});

describe.each(Object.entries(lists))("%s", (table, values) => {
  it("shows visitors only what is published", async () => {
    expect((await as(visitor, `select * from public.${table}`)).rows).toHaveLength(1);
    expect((await as(stranger, `select * from public.${table}`)).rows).toHaveLength(1);
    expect((await as(admin, `select * from public.${table}`)).rows).toHaveLength(2);
  });
  it("can only be changed by an admin", async () => {
    const add = `insert into public.${table} ${values} true) returning id`;
    await expect(as(visitor, add)).rejects.toThrow();
    await expect(as(stranger, add)).rejects.toThrow(/row-level security/);
    expect((await as(stranger, `update public.${table} set sort_order = 9 returning id`)).rows).toHaveLength(0);
    expect((await as(stranger, `delete from public.${table} returning id`)).rows).toHaveLength(0);
    const { id } = (await as(admin, add)).rows[0]!;
    expect((await as(admin, `delete from public.${table} where id = '${id}' returning id`)).rows).toHaveLength(1);
  });
});

describe("profile", () => {
  it("starts with one row that anyone can read", async () => {
    expect((await as(visitor, "select full_name from public.profile")).rows).toEqual([{ full_name: "Agbo Precious" }]);
  });
  it("can be edited by an admin and nobody else, and never added to or deleted", async () => {
    await expect(as(visitor, "update public.profile set headline = 'x'")).rejects.toThrow(/permission denied/);
    expect((await as(stranger, "update public.profile set headline = 'x' returning id")).rows).toHaveLength(0);
    expect((await as(admin, "update public.profile set headline = 'Hot' returning id")).rows).toHaveLength(1);
    await expect(as(admin, "delete from public.profile")).rejects.toThrow(/permission denied/);
    await expect(as(admin, "insert into public.profile (id) values (2)")).rejects.toThrow(/permission denied/);
  });
});

describe("enquiries", () => {
  it("can be sent by anyone and read only by an admin", async () => {
    await as(visitor, enquiry);
    await expect(as(visitor, "select * from public.enquiries")).rejects.toThrow(/permission denied/);
    expect((await as(stranger, "select * from public.enquiries")).rows).toHaveLength(0);
    expect((await as(stranger, "delete from public.enquiries returning id")).rows).toHaveLength(0);
    expect((await as(admin, "select * from public.enquiries")).rows).toHaveLength(1);
  });
  it("can't arrive already marked as dealt with", async () => {
    await as(visitor, "insert into public.enquiries (name, contact, message, is_handled, created_at) values ('Sly', '08031234567', 'Hi', true, '2001-01-01')");
    expect((await db.query("select is_handled, created_at > now() - interval '1 minute' as recent from public.enquiries where name = 'Sly'")).rows).toEqual([{ is_handled: false, recent: true }]);
  });
  it("stops a flood", async () => {
    for (let i = 0; i < 58; i++) await as(visitor, enquiry);
    await expect(as(visitor, enquiry)).rejects.toThrow(/too many enquiries/);
  });
});

describe("the admin list and photos", () => {
  it("can't be read or joined through the website", async () => {
    for (const who of [visitor, stranger, admin]) await expect(as(who, "select * from public.admin_users")).rejects.toThrow(/permission denied/);
    await expect(as(stranger, `insert into public.admin_users (user_id) values ('${OTHER}')`)).rejects.toThrow(/permission denied/);
  });
  it("only lets admins upload", async () => {
    const add = "insert into storage.objects (bucket_id, name) values ('media', 'dishes/a.webp')";
    await expect(as(visitor, add)).rejects.toThrow();
    await expect(as(stranger, add)).rejects.toThrow(/row-level security/);
    await expect(as(admin, add)).resolves.toBeDefined();
  });
});

describe("data rules", () => {
  it("refuses a job that ends before it starts", async () => {
    await expect(as(admin, "insert into public.experiences (role, place, start_year, end_year) values ('A', 'B', 2022, 2020)")).rejects.toThrow(/check constraint/);
  });
});
