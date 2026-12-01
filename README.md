# HUMASHA GOODS WHOLESALERS LLC

Company website + admin panel, running on Cloudflare Workers (static site + API + D1 database + R2 images).

## Publish (3 steps)
1. Upload all these files to a GitHub repository (not node_modules).
2. Cloudflare → Workers & Pages → Create → Import a repository. Project name must be `humasha-goods-wholesalers`.
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy`
3. Open `https://YOUR-SITE/admin` → "First time here? Set up administrator" → create your email + password (12+ characters). Do this immediately after the first deploy.

The database tables and the secret key are created automatically on the first visit. Nothing else is required.
Upload images from the admin Gallery tab (stored in R2).
