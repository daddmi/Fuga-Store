# FUGA STORE
React, TypeScript, Vite and Supabase.

## Product and design references

- [Website documentation](./WEBSITE-DOCUMENTATION.md)
- [Responsive marketplace wireframe](./FUGA-STORE-WIREFRAME.svg)
- [Design guide](./DESIGN.md)

## Run
    npm install
    npm run dev
    npm test
`.env` needs `VITE_SUPABASE_URL` and `VITE_SUPABASE_KEY` (publishable key only, never the service-role key).

The website's legal pages mirror the owner-provided handbook and remain drafts, not effective policies, until the operator details, unresolved decisions and Nigerian legal review are complete.

## Supabase setup
- Auth URL settings: add local and live addresses as redirect URLs, ending in `/**`.
- Google sign-in: create a Web OAuth client with redirect URI https://pmjpwbdmhwypbkqwrswg.supabase.co/auth/v1/callback and add its ID and secret to the Google provider.
- First admin, after registering (SQL editor):
  `insert into public.user_roles(user_id,role,status) select id,'admin','approved' from auth.users where email='YOUR_EMAIL';`

## Database changes
They are recorded in Supabase migration history. Save them into this repository:
`npx supabase link --project-ref pmjpwbdmhwypbkqwrswg` then `npx supabase migration fetch`.

## Deploy
Import the repository into Vercel (Vite preset) and add the two variables.

Set `VITE_MAINTENANCE=true` to show the maintenance page.

## Free Supabase plan
- **Email:** the built-in sender only reaches project team members and is for testing. Add custom SMTP (for example Brevo) under Authentication before real users register.
- **Pausing:** a project with no activity for a week is paused. Restore it from the dashboard.
- **Backups:** none are automatic. Export regularly with `supabase db dump`, and download storage files separately.
- **Limits:** 500 MB database, 1 GB files. The admin dashboard shows usage.
