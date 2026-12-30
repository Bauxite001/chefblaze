# Chef Blaze

Portfolio for Agbo Precious, with an admin section he runs himself. Next.js, React, TypeScript, Tailwind CSS, GSAP, Lenis, WebGL and Supabase.

## Run it

You need [Node.js](https://nodejs.org) 20.9 or newer.

```
npm install
npm run dev
```

Open http://localhost:3000. It works straight away with marked sample content. For full speed, use the production version:

```
npm run build
npm run start
```

The logo burns in on every load and reload of the home page. "Skip" or Esc ends it early. If you never see it move, the computer is set to show fewer animations (Windows: Settings > Accessibility > Visual effects > Animation effects).

`npm run check` runs lint, types, tests and a production build.

## Switch on the admin section

The admin needs a Supabase project to store things in.

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste all of `supabase/migrations/0001_schema.sql`, and run it once.
3. In **Authentication**, turn off new sign-ups. Then add Precious under **Users > Add user** with his email and a strong password.
4. Put that account on the admin list. In the SQL editor, with the real email:

   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'owner@example.com';
   ```

5. Copy `.env.example` to `.env.local` and fill in the project URL and the **publishable** key (called "anon public" in older projects). Never use the secret or service-role key: this app doesn't need it.
6. Restart and sign in at http://localhost:3000/admin.

Menu names in Supabase change from time to time and may differ slightly. Once connected, the site shows only what is in the database: the samples disappear, and empty sections are hidden until he fills them.

## What he can change

| Page | What it does |
| --- | --- |
| Enquiries | People who want to hire him, with a WhatsApp reply button and "dealt with" |
| Profile and contact | Headline, story, portrait, city, WhatsApp, email, Instagram, and the "Taking bookings" light |
| Experience | Every kitchen, client and course: role, place, years, what he did |
| Food he has cooked | Dishes with photo, story and ingredients. **Signature** puts one on the home page |
| Hire me for | The kinds of work he takes |
| Testimonials | Hidden until ticked. Only add words a real client agreed to |
| Questions | The answers people ask for before booking |

Changes show on the next page load. Phone photos are shrunk before upload.

**Enquiries don't send an alert to his phone or email.** They wait in the admin section, so he should look there regularly. Email alerts can be added later with a mail service.

## How it is protected

- `src/proxy.ts` turns away anyone not signed in.
- Every admin page and every save checks the admin list on the server.
- Row level security in the database enforces the same rule. Visitors can send an enquiry but can't read any. The form accepts at most 60 an hour in total.

## Change what is not in the admin

- Fixed sentences sit in the page and component they appear in, under `src/app/(site)` and `src/components`.
- Colours and fonts: `src/styles/globals.css` and `src/styles/site.css`.
- The fire: `src/components/fire`. The logo: `src/components/brand`.
- The hero pan: `public/images/pan.webp`. See `docs/PHOTO-GUIDE.md`.

## Before it goes live

- Replace the sample photographs and everything in [square brackets].
- Set `NEXT_PUBLIC_SHOW_DRAFT_LABELS=false`, and `NEXT_PUBLIC_SITE_URL` to the real address, plus the two Supabase values, wherever it is hosted.
- Run `npm run check`.
- Try it on a real iPhone and a mid-range Android.
