# SS Cake Factory Website

A modern and responsive cake shop website built using React and Vite.

## Live Demo

https://ss-cake-factory-showcase.vercel.app

## Features

- Responsive design
- Cake gallery showcase
- WhatsApp ordering integration
- Product-specific WhatsApp inquiries with selected product details and image links
- Contact information
- Location integration
- Mobile-friendly layout
- Fast loading performance

## Technologies Used

- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Vercel

## Product WhatsApp inquiries

The product details page has an inquiry button that opens WhatsApp with a prefilled message containing the selected product's ID, name, price, category, description, and exact image URL. Local catalog images use the deployed site's asset URL; managed catalog images use a Supabase signed URL generated when the customer clicks the inquiry button. These signed image links expire after one hour.

WhatsApp click-to-chat cannot attach an image file automatically. The image URL is included in the message, and the selected image is displayed on the product details page so the customer can review it before opening WhatsApp.

## Project Screenshots

Homepage Preview

![Homepage](public/thumbnail.jpg)

## Installation

Clone the repository

```bash
git clone https://github.com/vishunu36/ss-cake-factory-showcase.git
```

Install dependencies

```bash
npm install
```

Run locally

```bash
npm run dev
```

## Cake concept previews

When a cake name is not in the local catalog, customers can search Google Images or generate a clearly labeled AI concept preview. Generated previews are not saved to the catalog and do not indicate that a cake is available.

Set `OPENAI_API_KEY` as a server-side environment variable in Vercel. For local development, create an ignored `.env.local` file containing `OPENAI_API_KEY=...`. Do not use a `VITE_` prefix or commit the key. Image generation runs only after the customer clicks the button and may incur provider charges; set suitable usage limits in your OpenAI account.

## Administrator access setup

Administrator sign-in uses Supabase Email and Password. No SMS provider or paid messaging service is used. Supabase Auth accounts must be provisioned by an owner; the application does not expose a sign-up flow. In Supabase Auth settings, disable public sign-ups and enable Email/Password sign-in.

Review and apply all migrations in `supabase/migrations/` to the intended Supabase project, in timestamp order. They add admin membership, RLS-protected operations tables, managed catalog support, public product read RPCs, private media buckets, and the restricted administrator allowlist. Before applying them to an existing project, review the schema and Storage bucket names, take a database backup, and confirm the new `sscf-*` buckets do not already contain public media. The first migration stops if one of its new media buckets already exists as public.

Only these case-insensitive email addresses are authorized administrators:

- `vishwavrp201@gmail.com`
- `sainaidusainaidu@gmail.com`

If sign-in displays “Supabase setup is incomplete” or “Administrator access could not be verified,” check that the site's `VITE_SUPABASE_URL` points to the intended project and apply every SQL migration in `supabase/migrations/` to that project in timestamp order. Review the migrations and take a backup before applying them to an existing database. If the functions were just created but Supabase still reports `PGRST202`, reload the API schema cache from the Supabase SQL Editor with `NOTIFY pgrst, 'reload schema';`. Do not bypass the administrator verification or grant browser access to the membership table.

Create and confirm these accounts in Supabase Auth; public sign-ups must remain disabled. The restricted-administrator migration activates matching, confirmed accounts that already exist and deactivates active memberships for all other emails. If an account is created later, add its Auth user ID through a trusted SQL/database session:

```sql
INSERT INTO public.sscf_admin_members (user_id)
SELECT id
FROM auth.users
WHERE lower(btrim(email)) IN (
  'vishwavrp201@gmail.com',
  'sainaidusainaidu@gmail.com'
)
  AND email_confirmed_at IS NOT NULL
ON CONFLICT (user_id)
DO UPDATE SET is_active = true;
```

The database checks the authenticated user's current, confirmed email against this allowlist and an active membership for every admin-protected operation, including Storage access. It permits at most two active administrators. Never grant browser users permission to manage the membership table. The dashboard can manage products (including the existing local catalog after using “Import local catalog”), orders, celebrations, and website content. The import is repeatable and skips products already imported.

Configure these values in Vercel's project environment settings (and in the ignored `.env.local` for local development):

```text
VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<your-publishable-key>
```

The publishable key is intended for browser use; never put a Supabase service-role/secret key in a `VITE_` variable. Restart the Vite dev server after changing `.env.local`; redeploy after changing Vercel variables. Verify email/password login, logout, session persistence, and RLS/Storage access against the configured Supabase project before production use.

Build project

```bash
npm run build
```

## Author

Vishnu Vardhan

GitHub:
https://github.com/vishunu36

LinkedIn:
https://www.linkedin.com/in/kanneboina-vishnuvardhan-a494a2293
