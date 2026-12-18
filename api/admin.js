const crypto = require("crypto");
const { neon } = require("@neondatabase/serverless");
const sql = neon(process.env.DATABASE_URL);
let ready;
const init = () => (ready = ready || sql`create table if not exists talepler (
  no text primary key,
  durum text not null default 'bekliyor',
  data jsonb not null,
  created_at timestamptz not null default now()
)`);

function authed(req) {
  const a = Buffer.from(String(req.headers["x-admin-key"] || ""));
  const b = Buffer.from(String(process.env.ADMIN_PASSWORD || ""));
  return b.length > 0 && a.length === b.length && crypto.timingSafeEqual(a, b);
}

module.exports = async (req, res) => {
  if (!authed(req)) return res.status(401).json({ error: "yetkisiz" });
  try {
    await init();
    if (req.method === "GET") {
      const rows = await sql`select no, durum, data, created_at from talepler order by created_at desc limit 300`;
      return res.json(rows.map((r) => ({ ...r.data, no: r.no, durum: r.durum, t: new Date(r.created_at).getTime() })));
    }
    if (req.method === "POST") {
      const { no, durum } = req.body || {};
      const id = String(no || "").replace(/[^A-Za-z0-9-]/g, "");
      if (durum === "sil") await sql`delete from talepler where no = ${id}`;
      else if (["bekliyor", "onaylandi", "reddedildi"].includes(durum)) await sql`update talepler set durum = ${durum} where no = ${id}`;
      else return res.status(400).json({ error: "geçersiz durum" });
      return res.json({ ok: true });
    }
    res.status(405).end();
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "sunucu hatası" });
  }
};
