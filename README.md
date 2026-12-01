# DealExit

DealExit is a business acquisition marketplace built with Laravel 12, Inertia, React, TypeScript, Tailwind CSS, and MySQL.

## Run locally

Requirements: PHP 8.2+, Composer, Node.js 20+, and MySQL.

1. Install the backend dependencies and create a local environment file:

   ```bash
   composer install
   copy .env.example .env
   php artisan key:generate
   ```

2. Set the MySQL database name, username, and password in `.env`. Create that database first, then run:

   ```bash
   php artisan migrate --seed
   npm install
   npm run build
   php artisan serve
   ```

3. Open `/register`, create your first account, then grant it the admin role:

   ```bash
   php artisan dealexit:grant-role you@example.com admin
   ```

The admin dashboard is at `/admin`. Use the review queue to approve seller listings. Registration supports buyer, seller, or combined accounts.

## Implemented workflows

- Seller profiles, listing drafts, image uploads, moderation, and publication.
- Public search, filtering, pagination, favorites, and saved searches.
- Buyer offers, counteroffers, private conversations, and database notifications.
- Deal status tracking, shared tasks, and private document uploads/downloads for the two deal parties.
- Admin tools for listing review, user and seller verification status, categories, reports, and activity history.
- Public read-only REST endpoints under `/api/v1/businesses`.

Listing photos are delivered through an application route that checks publication status or listing ownership. Deal documents are stored on the private local disk under `storage/app/private` and access is restricted to the deal's buyer and seller; include this directory in encrypted backups. The app does not handle funds or provide legal or financial advice.

## Configuration notes

- `.env.example` uses MySQL with database-backed sessions, cache, and queues. Change these only to match the services configured for your deployment.
- Set `APP_ENV=production`, `APP_DEBUG=false`, a real `APP_URL`, mail delivery, and encrypted backups before a public launch.
- External AI provider credentials and live AI services are not configured yet. The planned AI features should be enabled only after provider, budget, privacy, and review rules are agreed.
- The public API currently supports browsing published listings; private marketplace actions use authenticated web routes.

See [the implementation plan](docs/implementation-plan.md) for milestone status and release work.
