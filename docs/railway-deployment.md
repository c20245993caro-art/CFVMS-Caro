# Deploying to Railway

1. Create a Railway project, add a MySQL database, and deploy this repository as
   a web service from the repository root. Railway's Railpack builder detects
   Laravel and the `package.json`, installs the dependencies, builds the frontend,
   and starts the app with FrankenPHP.
2. In the web service's variables, set `DB_CONNECTION=mysql` and add references
   to the MySQL service's
   `MYSQLHOST`, `MYSQLPORT`, `MYSQLDATABASE`, `MYSQLUSER`, and `MYSQLPASSWORD`
   variables. The app also detects `MYSQLHOST` as MySQL when
   `DB_CONNECTION` is not set.
3. Set `APP_KEY` to a generated Laravel key, `APP_ENV=production`,
   `APP_DEBUG=false`, and `APP_URL` to the public Railway URL. Generate a key
   locally with `php artisan key:generate --show`.
4. Generate a Railway domain for the web service. Set the service health check
   path to `/up` if you want Railway to verify the app before routing traffic.

Railpack runs Laravel database migrations on startup by default. Do not run
`db:seed` in production; demo seed data is intended for local development and
tests.

Railway's container filesystem is ephemeral. If the application stores user
uploads locally, use object storage or configure a persistent volume for those
files.
