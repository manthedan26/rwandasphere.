# RwandaSphere

A Next.js + Supabase starter for a Rwanda-focused institution discovery and review platform.

## Included
- Custom RwandaSphere SVG wordmark
- Homepage and institution directory
- Email/password signup and login
- Unified account system with database-backed roles
- User dashboard
- Institution detail pages and review submission
- Supabase PostgreSQL schema with initial tables and row-level security policies

## 1. Requirements
- Node.js 20 or newer
- A GitHub account
- A Supabase project
- A Vercel account

## 2. Create the database
1. Create a Supabase project.
2. Open **SQL Editor** in Supabase.
3. Open `supabase/schema.sql` from this project.
4. Paste the complete SQL into the editor and run it.
5. In Supabase Authentication settings, configure your site URL and allowed redirect URLs for local development and your Vercel domain.
6. Enable email confirmation. Configure SMTP before relying on production email delivery.

The schema creates profiles, institutions, institution membership requests, reviews, institution responses and review reports.

## 3. Configure the app
Copy `.env.example` to `.env.local` and enter:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Find these in Supabase: Project Settings → API.

Never put a Supabase `service_role` key in a `NEXT_PUBLIC_` variable or browser code.

## 4. Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## 5. Publish with GitHub and Vercel
1. Create a GitHub repository named `rwandasphere`.
2. Upload/push this project to the repository.
3. In Vercel, import the GitHub repository.
4. Add the two Supabase environment variables in Vercel Project Settings → Environment Variables.
5. Deploy.
6. Add the final Vercel domain to Supabase Auth URL configuration.

## 6. Account roles
New signups automatically receive the `user` role.
Institution access must be granted only after an administrator verifies the representative.
Admin role assignment is intentionally not exposed in the public app.

To assign the first administrator:
1. Sign up using the email you will use as the administrator.
2. In Supabase Authentication → Users, copy that user's UUID.
3. Run this in the Supabase SQL Editor:
```sql
update public.profiles
set role = 'admin'
where id = 'PASTE-YOUR-USER-UUID-HERE';
```
Do not share the admin credentials or SQL editor access.

## Important before public launch
This is a functional starter, not a finished production platform. Before public launch, add and test:
- Admin-only server actions/API for approving institutions, memberships and reviews.
- Institution registration and verified claim workflow.
- Secure institution response workflow.
- Photo storage bucket, upload limits and moderation.
- Review reporting UI and moderation dashboard.
- Password reset and email confirmation callback pages.
- Stronger anti-spam protections, rate limits and audit logs.
- Privacy policy, terms, community guidelines and data retention process.
- Automated tests, backups and security review.

Do not publish real user data or allow public reviews until the moderation and admin workflows have been tested.
