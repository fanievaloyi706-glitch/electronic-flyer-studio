# Electronic Flyer Studio

A starter web app for Electronic Flyer Studio using React, Vite and Supabase.

## Included
- Email sign-up and sign-in through Supabase Auth
- Customer dashboard
- Save flyer project names and upload artwork to the private `flyer-designs` bucket
- Campaign creation and listing
- Read-only customer orders page

## 1. Configure Supabase
1. Copy `.env.example` to a new file named `.env`.
2. Set `VITE_SUPABASE_URL` to your Supabase Project URL.
3. Set `VITE_SUPABASE_ANON_KEY` to your Supabase Publishable key.
4. Do not put a `service_role` or secret key in the browser app.

## 2. Run the app
Install Node.js, then in this folder run:
```bash
npm install
npm run dev
```
For a production build:
```bash
npm run build
```

## Important notes
- The app expects the `profiles`, `flyers`, `campaigns`, and `orders` tables created in the Supabase project.
- It expects a private Storage bucket named `flyer-designs` and the per-user folder policies configured in Supabase.
- Flyer uploads are stored as private object paths. A later iteration should create signed URLs for previews and downloads.
- The existing orders table is read-only for customers. Order creation and admin workflows need separate secure policies and role design before launch.
- This is a starter app, not yet a publicly deployed website. Test with a non-sensitive account before inviting customers.
