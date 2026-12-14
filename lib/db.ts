import path from "path";

type Row = Record<string, any>;
export interface DB {
  query(sql: string, params?: any[]): Promise<Row[]>;
}

const SCHEMA = `
create table if not exists users (
  id text primary key,
  email text unique not null,
  name text not null
);
create table if not exists documents (
  id text primary key,
  owner_id text not null references users(id),
  title text not null default 'Untitled document',
  content text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists shares (
  document_id text not null references documents(id) on delete cascade,
  user_id text not null references users(id),
  role text not null check (role in ('editor','viewer')),
  primary key (document_id, user_id)
);
insert into users (id, email, name) values
  ('u-ana', 'ana@example.com', 'Ana Reyes'),
  ('u-ben', 'ben@example.com', 'Ben Carter'),
  ('u-cara', 'cara@example.com', 'Cara Singh')
on conflict (id) do nothing;
`;

const g = globalThis as unknown as { __db?: Promise<DB> };

async function create(): Promise<DB> {
  const url = process.env.DATABASE_URL;
  let db: DB;
  if (url) {
    const { Pool } = await import("pg");
    const pool = new Pool({
      connectionString: url,
      ssl: url.includes("localhost") ? undefined : { rejectUnauthorized: false },
      max: 5,
    });
    db = { query: async (sql, params) => (await pool.query(sql, params)).rows };
    await pool.query(SCHEMA);
  } else {
    // Zero-setup local mode: an embedded Postgres (PGlite) stored on disk.
    const { PGlite } = await import("@electric-sql/pglite");
    const dir = process.env.LOCAL_DB_DIR || path.join(process.cwd(), ".data", "pglite");
    const lite = new PGlite(dir === "memory" ? undefined : dir);
    await lite.exec(SCHEMA);
    db = { query: async (sql, params) => (await lite.query(sql, params)).rows as Row[] };
  }
  return db;
}

export function getDb(): Promise<DB> {
  if (!g.__db) g.__db = create();
  return g.__db;
}
