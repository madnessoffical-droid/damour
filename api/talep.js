const { neon } = require("@neondatabase/serverless");
const sql = neon(process.env.DATABASE_URL);
let ready;
const init = () => (ready = ready || sql`create table if not exists talepler (
  no text primary key,
  durum text not null default 'bekliyor',
  data jsonb not null,
  created_at timestamptz not null default now()
)`);

const FEE = 5000;
const s = (v, n) => String(v == null ? "" : v).trim().slice(0, n);
const num = (v) => (Number.isFinite(+v) && +v >= 0 && +v < 1e9 ? Math.round(+v) : null);

module.exports = async (req, res) => {
  try {
    await init();
    if (req.method === "GET") {
      const no = s(req.query.no, 20).replace(/[^A-Za-z0-9-]/g, "");
      const r = await sql`select durum from talepler where no = ${no}`;
      return res.json({ durum: r[0] ? r[0].durum : null });
    }
    if (req.method !== "POST") return res.status(405).end();

    const b = req.body || {};
    const masa = +b.masa, kisi = +b.kisi;
    const food = num(b.food), tax = num(b.tax), total = num(b.total);
    const items = Array.isArray(b.items) ? b.items.slice(0, 40).map((i) => [s(i[0], 80), num(i[1])]) : null;
    const ok =
      s(b.ad, 60) && s(b.tel, 30) &&
      /^\d{4}-\d{2}-\d{2}$/.test(b.tarih) && /^\d{2}:\d{2}$/.test(b.saat) &&
      masa >= 1 && masa <= 12 && kisi >= 1 && kisi <= 12 &&
      items && items.every((i) => i[1] !== null) &&
      food === items.reduce((a, i) => a + i[1], 0) &&
      num(b.fee) === FEE && Math.abs(total - (food + FEE) * 1.1) <= 1 && tax !== null;
    if (!ok) return res.status(400).json({ error: "geçersiz talep" });

    const no = "DA-" + Math.random().toString(36).slice(2, 6).toUpperCase() + Date.now().toString(36).slice(-2).toUpperCase();
    const data = { masa, kisi, ad: s(b.ad, 60), tel: s(b.tel, 30), tarih: b.tarih, saat: b.saat, not: s(b.not, 300), items, food, fee: FEE, tax, total };
    await sql`insert into talepler (no, data) values (${no}, ${JSON.stringify(data)}::jsonb)`;
    res.json({ ok: true, no });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "sunucu hatası" });
  }
};
