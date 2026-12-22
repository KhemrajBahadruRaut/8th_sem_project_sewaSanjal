# SewaSanjal Backend Guide

This guide describes the files that belong to the Laravel backend at `D:\kathford\8th_sem\Final_Project\sewaSanjal_backend`. It focuses on project-maintained files. Laravel's `vendor/` dependencies and generated files under `storage/` and `bootstrap/cache/` are not listed one by one because they are created or managed by the framework and Composer.

## What the backend currently does

This checkout is a Laravel API foundation with administrator authentication. It exposes a JSON health response at `GET /`, administrator registration/login/session/logout endpoints under `/api/admin`, and the Sanctum-authenticated current-user example at `GET /api/user`. The rest of the project is mostly Laravel setup for users, sessions, cache, queued jobs, mail, and storage. There are no service-booking, provider, listing, payment, or other SewaSanjal business endpoints in the files inspected here yet.

## Request flow

1. A web request reaches `public/index.php` (the web server's document root should be `public/`).
2. That file loads Composer's autoloader and starts the app using `bootstrap/app.php`.
3. `bootstrap/app.php` registers the web, API, console, and `/up` health routes and configures API errors to render as JSON.
4. Laravel matches the request against `routes/web.php` or `routes/api.php`. API routes receive Laravel's `/api` prefix.
5. The route returns a response directly or, for `/api/user`, asks Sanctum authentication middleware to identify the caller first.
6. Configuration in `config/` reads environment settings; models and database migrations define the data structures used by the app.

## Root files

| File | Purpose and what happens there |
|---|---|
| `.editorconfig` | Shared editor formatting preferences so contributors format files consistently. |
| `.env` | Local, private runtime settings such as app key and database credentials. Laravel reads it through `env()` calls in configuration. Do not commit or share its secret values. |
| `.env.example` | Safe template of environment variable names and example defaults for setting up another environment. Copy it to `.env`, then configure real values privately. |
| `.gitattributes` | Git attributes for text normalization and archive/export behavior. It does not run as part of an HTTP request. |
| `.gitignore` | Tells Git to leave local environment files, dependencies, caches, and other generated/runtime files untracked. |
| `artisan` | Command-line entry point. It loads Composer and the Laravel app, then runs commands such as `php artisan migrate` or `php artisan route:list`. |
| `CLAUDE.md` | Repository-specific assistant setup notes. It currently asks an assistant to install Laravel Boost before application changes; that setup is separate from normal backend request handling. |
| `composer.json` | Declares PHP/Laravel dependencies, autoload namespaces, and Composer scripts such as setup, development, and tests. |
| `composer.lock` | Pins the exact dependency versions Composer resolved. Composer uses it to install repeatable versions; it contains dependency metadata, not application behavior. |

## Application code

| File | Purpose and what happens there |
|---|---|
| `app/Http/Controllers/Controller.php` | Empty base controller for future HTTP controllers. |
| `app/Http/Controllers/AdminAuthController.php` | Validates first-admin registration, checks administrator credentials at login, creates Sanctum personal access tokens, returns a minimal user object, verifies administrator status for `/api/admin/me`, and revokes the current token at logout. Registration returns HTTP 409 after an administrator already exists. |
| `app/Models/User.php` | Eloquent user model and authentication identity. Allows `name`, `email`, `password`, and `is_admin` to be mass-assigned; hides password and remember token from serialized output; casts verification time and administrator flag and hashes assigned passwords. Includes Sanctum token support, factories, and notifications. |
| `app/Providers/AppServiceProvider.php` | Place to register and initialize application-wide services. Both hooks are currently empty. |
| `bootstrap/app.php` | Builds the Laravel application, connects route files, enables `/up`, leaves the middleware customization callback empty, and makes API exceptions return JSON when appropriate. |
| `bootstrap/providers.php` | Lists application service providers Laravel should load. Currently it registers only `AppServiceProvider`. |
| `public/index.php` | HTTP front controller. Checks maintenance mode, loads Composer, boots Laravel, captures the incoming request, and sends it through the application. |
| `routes/api.php` | API route declarations. `POST /api/admin/register` creates the initial admin, `POST /api/admin/login` checks credentials, and protected `GET /api/admin/me` and `POST /api/admin/logout` validate/revoke tokens. Login and signup are throttled. `GET /api/user` remains a protected Laravel example route. |
| `routes/web.php` | Browser/web route declarations. `GET /` returns JSON `{ success: true, message: ... }`, acting as a simple “server is running” response. |
| `routes/console.php` | Defines Artisan-only commands. It currently registers Laravel's `inspire` command; it does not define HTTP endpoints. |

## Configuration files

These files return configuration arrays. They read deployment-specific values from `.env`, allowing the same code to run with different settings.

| File | What it configures |
|---|---|
| `config/app.php` | App name, environment, URL, timezone, locale, encryption key/cipher, and maintenance mode behavior. |
| `config/auth.php` | Authentication defaults, guards and user providers, plus password reset settings. The user provider uses the `User` model. |
| `config/cache.php` | Cache store options (array, database, file, Redis, and others) and cache key prefix. The default store is selected from the environment. |
| `config/database.php` | Database connection definitions (SQLite, MySQL/MariaDB, PostgreSQL, SQL Server), migration table, and Redis settings. The default connection is selected from the environment. |
| `config/filesystems.php` | Local/public and S3 storage disks and the public storage URL. |
| `config/logging.php` | Log channels and where/how application errors and messages are written. |
| `config/mail.php` | Mail transport options and default sender details. The default mailer comes from the environment. |
| `config/queue.php` | Queue connection options, batch metadata, and failed-job storage. The default queue comes from the environment. |
| `config/sanctum.php` | Sanctum stateful frontend domains, token expiration behavior, and middleware used for first-party SPA authentication. |
| `config/services.php` | Credentials/settings for external providers such as Postmark, Resend, and AWS, read from environment variables. |
| `config/session.php` | Session storage driver, lifetime, cookie name/security/scope, and database connection/table options. |

## Database files

| File | Purpose and what happens there |
|---|---|
| `database/migrations/0001_01_01_000000_create_users_table.php` | Creates `users` with name, unique email, verification timestamp, password, remember token, and timestamps. Also creates password-reset token and server-session tables. `down()` removes these tables. |
| `database/migrations/0001_01_01_000001_create_cache_table.php` | Creates database-backed `cache` and `cache_locks` tables for cached values and lock coordination. |
| `database/migrations/0001_01_01_000002_create_jobs_table.php` | Creates queue tables for pending jobs, job batches, and failed jobs. These are infrastructure tables; their presence alone does not mean the app currently dispatches jobs. |
| `database/migrations/2026_12_22_074241_create_personal_access_tokens_table.php` | Creates Sanctum's polymorphic personal access token table with hashed token, abilities, last-use time, expiry, and timestamps. This supports token authentication when tokens are issued by application code. |
| `database/migrations/2026_12_22_080000_add_is_admin_to_users_table.php` | Adds a boolean `is_admin` flag (false by default) to existing and new user records so the API can authorize the admin area. |
| `database/factories/UserFactory.php` | Produces fake user attributes for development/tests. Its default password is the literal `password` after hashing, so generated users are test data, not production accounts. `unverified()` makes the verification timestamp empty. |
| `database/seeders/DatabaseSeeder.php` | Main entry point for `db:seed`. It currently does nothing; despite importing `User`, it does not create any records. |
| `database/.gitignore` | Keeps local database files (commonly SQLite) out of Git. |

## Public and runtime support files

| File/folder | Purpose and what happens there |
|---|---|
| `public/.htaccess` | Apache rewrite rules that route non-file requests to Laravel's `index.php` and apply basic public-directory handling. |
| `public/robots.txt` | Instructions for search engine crawlers; it does not affect API behavior. |
| `public/favicon.ico` | Browser tab/site icon. |
| `storage/` | Writable runtime area for logs, compiled Blade views, sessions/cache, and application files. Some current contents are generated and should not be edited as source. |
| `vendor/` | Composer-installed framework and third-party PHP packages. These files implement Laravel/Sanctum dependencies and should be managed through Composer. |
| `bootstrap/cache/` | Generated package/service discovery and cached bootstrap data. Laravel regenerates these as needed. |

## Current behavior and gaps

- The admin API supports first-admin registration, login, current-admin lookup, and logout. No profile-edit or SewaSanjal service/booking domain routes are defined yet.
- The root health response is declared in `routes/web.php`, so it is available at `/`; Laravel's separate framework health endpoint is `/up`.
- Sanctum's token table and `HasApiTokens` support are used by the admin endpoints. The Next.js frontend stores the returned token in an HttpOnly cookie and sends it to the API as a bearer token. `/api/user` still needs a valid Sanctum session or token.
- The first registration through `/api/admin/register` becomes the administrator. Further public administrator registrations are rejected; additional admin accounts must be granted through trusted backend/database administration.
- The seeder is empty, and the only factory is for generic users. There is no sample SewaSanjal domain data yet.

## Typical local commands

Run these from the backend directory after configuring `.env` and installing Composer dependencies:

```powershell
php artisan serve
php artisan route:list
php artisan migrate
php artisan migrate:status
```

The first command starts the local HTTP server. `route:list` shows the active endpoint map, and the migration commands create or inspect the tables described above. `GET /` can be opened without authentication; `GET /api/user` needs valid Sanctum authentication.
