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

The admin dashboard is at `/admin`. Use the review queue to approve seller listings. Registration supports buyer, seller, or combined accounts. New accounts must verify their email before opening marketplace, deal, or admin workflows; configure mail delivery so verification links reach users.

## Implemented workflows

- Seller profiles, listing drafts, image uploads, moderation, and publication.
- Public search, filtering, pagination, favorites, and saved searches.
- Buyer offers, counteroffers, private conversations, and database notifications.
- Deal status tracking, shared tasks, and private document uploads/downloads for the two deal parties.
- Admin tools for listing review, user and seller verification status, categories, reports, and activity history.
- Public read-only REST endpoints under `/api/v1/businesses`, limited to 60 requests per minute per client.
- Arabic and English interfaces with a first-visit language picker, persistent language selection, RTL layouts, and localized forms, notifications, dates, and currencies.

Listing photos are delivered through an application route that checks publication status or listing ownership. Deal documents are stored on the private local disk under `storage/app/private` and access is restricted to the deal's buyer and seller; include this directory in encrypted backups. The app does not handle funds or provide legal or financial advice.

The language menu is available in public and account pages, including the mobile navigation. The selection lasts for one year in an encrypted HTTP-only cookie and survives signing out. Interface strings live in `resources/js/locales` and Laravel translations in `lang/ar`. Listing content and conversation text keep their original language; automatic offer messages use the language selected when created.

## Email OTP login with Gmail

From **Forgot your password?**, enter an existing account's email address to receive a six-digit sign-in code. A correct code signs into that account; incorrect or expired codes cannot sign in. Codes expire after 10 minutes, allow five verification attempts, and can be resent after 60 seconds. Resending replaces the previous code. OTP emails are sent synchronously, so this flow does not require a queue worker.

Configure one sender account for the website. `MAIL_USERNAME`, `MAIL_PASSWORD`, and `MAIL_FROM_ADDRESS` identify that sender. Every OTP recipient comes from the matching account in the `users` table, so Gmail, Outlook, Yahoo, and other email addresses can receive codes. Each user enters only their registered email and the code received in their inbox.

To deliver these emails through Gmail:

1. Enable **2-Step Verification** for the Google account that will send the emails, then create an [App Password](https://myaccount.google.com/apppasswords). Use the generated app password rather than the account's normal password.
2. Fill the following settings in your local `.env`. Replace the example address with the sending Gmail address and enter the app password without spaces:

   ```dotenv
   MAIL_MAILER=smtp
   MAIL_SCHEME=smtp
   MAIL_HOST=smtp.gmail.com
   MAIL_PORT=587
   MAIL_USERNAME="your-account@gmail.com"
   MAIL_PASSWORD="your-google-app-password"
   MAIL_FROM_ADDRESS="your-account@gmail.com"
   MAIL_FROM_NAME="${APP_NAME}"
   ```

   Port 587 with the `smtp` scheme uses STARTTLS. `MAIL_FROM_ADDRESS` should match the sending account or an address authorized by it. If `MAIL_URL` is set, remove it or update it to match these settings because it can override the SMTP connection settings.
3. Apply the settings with `php artisan config:clear`, then test the Forgot Password flow using an account registered in the application.

Selecting the Gmail transport does not configure credentials: `MAIL_USERNAME`, `MAIL_PASSWORD`, and `MAIL_FROM_ADDRESS` still need your real values locally. Keep the app password in `.env`; do not commit it. The `log` and `array` mailers do not deliver messages to an inbox.

## Configuration notes

- `.env.example` uses MySQL with database-backed sessions, cache, and queues. Change these only to match the services configured for your deployment.
- Set `APP_ENV=production`, `APP_DEBUG=false`, a real `APP_URL`, mail delivery, and encrypted backups before a public launch.
- External AI provider credentials and live AI services are not configured yet. The planned AI features should be enabled only after provider, budget, privacy, and review rules are agreed.
- The public API currently supports browsing published listings; private marketplace actions use authenticated web routes.

See [the implementation plan](docs/implementation-plan.md) for milestone status and release work.
