# Database Setup Instructions

## Prerequisites

1. **Install PostgreSQL**:
   - Download the PostgreSQL installer for Windows from the official site: [PostgreSQL Downloads](https://www.postgresql.org/download/windows/)
   - Follow the installation wizard. **Important:** Remember the password you set for the default `postgres` user during installation, as you'll need it later.
   - It's recommended to include the **pgAdmin** tool during installation to easily manage your databases via a graphical user interface.

2. **System Requirements**:
   - Make sure you have all project dependencies installed by running the following command in the root of your project:
     ```bash
     npm install
     ```
     *(This ensures the `pg` package needed to connect to the database is installed).*

---

## Step 1: Create a Local Database

1. Open **pgAdmin** (installed alongside PostgreSQL).
2. Connect to your local server (e.g., `PostgreSQL 16`) using the master password you set during installation.
3. In the left sidebar, right-click on **Databases** -> **Create** -> **Database...**
4. Give it a name (for example, `learning_e`) and click **Save**.

---

## Step 2: Configure Environment Variables

Your backend uses standard Node environment variables to connect to PostgreSQL. You need to supply a connection string.

1. In the root directory of your project (the same folder as `package.json`), create a new file named `.env`.
2. Add the following line to the `.env` file:
   ```env
   DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/learning_e
   ```
   - **`postgres`**: This is the default username. Change if you created a different one.
   - **`YOUR_PASSWORD`**: Replace this with the password you set during Postgres installation.
   - **`localhost:5432`**: The default host and port for PostgreSQL.
   - **`learning_e`**: The name of the database you created in Step 1.

---

## Step 3: Run Database Migrations

Your database schema (the tables for users, courses, lessons, etc.) needs to be initialized. A migration script has already been built for this at `server/models/migrate.js`.

1. Open your terminal in the root directory.
2. If your `.env` variables are correctly set, run the migration script:
   ```bash
   node --env-file=.env server/models/migrate.js
   ```
   *(We recommend using the `--env-file=.env` flag on newer versions of Node.js so that the script can access the `DATABASE_URL`)*.

3. You should see the following output:
   ```
   Database migration completed successfully.
   ```

### ⚠️ A Note on Modules
Because your `package.json` declares `"type": "module"`, but `migrate.js` uses CommonJS (`require`), you may see a "require is not defined" error when running the script. If this happens, you can easily fix it by renaming the file extensions of `migrate.js` and `db.js` to `.cjs`, e.g., `node --env-file=.env server/models/migrate.cjs`.

---

## Step 4: Troubleshooting Connection Issues

- **`password authentication failed for user "postgres"`**: Your password in the `DATABASE_URL` string is incorrect. 
- **`Connection refused`**: Ensure the PostgreSQL service is actively running on your machine (you can verify this in the Windows "Services" application).
- **`database "learning_e" does not exist`**: You forgot to complete Step 1 and manually create the database in pgAdmin first.

