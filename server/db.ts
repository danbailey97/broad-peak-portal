import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

// DB at project root so publish_website persistence snapshots it automatically
const DB_PATH = process.env.DB_PATH || path.join(process.env.NODE_ENV === 'production' ? '/data' : process.cwd(), 'data.db');

// Keep uploads in data/ subdirectory
const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new Database(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS newsletters (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    filename TEXT NOT NULL,
    filepath TEXT NOT NULL,
    uploaded_at TEXT NOT NULL,
    published INTEGER DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS datasheets (
    id TEXT PRIMARY KEY,
    vendor TEXT NOT NULL,
    product TEXT NOT NULL,
    category TEXT NOT NULL,
    filename TEXT NOT NULL,
    filepath TEXT NOT NULL,
    uploaded_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admin_sessions (
    token TEXT PRIMARY KEY,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sf_cache (
    domain TEXT PRIMARY KEY,
    data TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS account_managers (
    email TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    display_name TEXT NOT NULL,
    phone TEXT,
    photo_path TEXT,
    calendly TEXT,
    welcome_video_path TEXT,
    updated_at TEXT NOT NULL
  );


  CREATE TABLE IF NOT EXISTS research_docs (
    id TEXT PRIMARY KEY,
    category TEXT NOT NULL,
    title TEXT NOT NULL,
    filename TEXT NOT NULL,
    filepath TEXT NOT NULL,
    uploaded_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS assessments (
    id TEXT PRIMARY KEY,
    domain TEXT NOT NULL,
    type TEXT NOT NULL,
    submitted_at TEXT NOT NULL,
    answers TEXT NOT NULL,
    score INTEGER,
    label TEXT
  );

  CREATE TABLE IF NOT EXISTS customer_auth (
    domain TEXT PRIMARY KEY,
    password_hash TEXT,           -- bcrypt hash; NULL = use universal CUSTOMER_PASSWORD
    totp_secret TEXT,             -- base32 TOTP secret; NULL = not set up
    totp_enabled INTEGER DEFAULT 0, -- 1 = 2FA required on login
    reset_token TEXT,             -- short-lived reset token (UUID)
    reset_expires TEXT,           -- ISO timestamp
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

// Customer sessions (token -> domain) and portal activity log
db.exec(`
  CREATE TABLE IF NOT EXISTS customer_sessions (
    token TEXT PRIMARY KEY,
    domain TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS activity_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    domain TEXT NOT NULL,
    event TEXT NOT NULL,
    detail TEXT,
    ts TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_activity_domain_ts ON activity_log(domain, ts);

  -- People allowed to sign in: Contacts on the customer's Salesforce Account
  CREATE TABLE IF NOT EXISTS portal_contacts (
    email TEXT PRIMARY KEY,
    name TEXT,
    domain TEXT NOT NULL,
    account_name TEXT,
    sf_contact_id TEXT,
    sf_account_id TEXT,
    synced_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_portal_contacts_domain ON portal_contacts(domain);
`);
try { db.exec('ALTER TABLE customer_sessions ADD COLUMN user_email TEXT'); } catch { /* exists */ }
try { db.exec('ALTER TABLE activity_log ADD COLUMN user_email TEXT'); } catch { /* exists */ }

// Safe migrations for columns added after initial deployment
try { db.exec('ALTER TABLE account_managers ADD COLUMN welcome_video_path TEXT'); } catch { /* already exists */ }

// Admin-editable email address that portal invite / reset emails are sent to.
// Kept separate from portal_contacts so the daily Salesforce contact sync never wipes it.
db.exec(`
  CREATE TABLE IF NOT EXISTS contact_overrides (
    email TEXT PRIMARY KEY,
    send_to TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS invite_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL,
    send_to TEXT NOT NULL,
    kind TEXT NOT NULL,
    method TEXT,
    status TEXT,
    sent_at TEXT NOT NULL
  );
  -- Active Projects: open opportunities (POC, Commercial Approval, Renewal).
  -- id is the Salesforce Opportunity Id when synced, or proj_<uuid> when added in Admin.
  CREATE TABLE IF NOT EXISTS portal_projects (
    id TEXT PRIMARY KEY,
    domain TEXT NOT NULL,
    name TEXT NOT NULL,
    stage TEXT NOT NULL,
    close_date TEXT,
    project_text TEXT,
    vidyard_link TEXT,
    docusign_link TEXT,
    proposal_link TEXT,
    proposal_file TEXT,
    proposal_file_name TEXT,
    renewal_products TEXT,
    renewal_expires TEXT,
    source TEXT NOT NULL DEFAULT 'manual',
    updated_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_portal_projects_domain ON portal_projects(domain);
`);

export default db;
