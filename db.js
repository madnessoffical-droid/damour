const { neon } = require("@neondatabase/serverless");
const sql = neon(process.env.DATABASE_URL);
let ready;
function init() {
  ready = ready || sql`create table if not exists talepler (
    no text primary key,
    durum text not null default 'bekliyor',
    data jsonb not null,
    created_at timestamptz not null default now()
  )`;
  return ready;
}
module.exports = { sql, init };
