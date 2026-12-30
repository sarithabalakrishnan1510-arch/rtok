// Postgres (Neon). Without DATABASE_URL the site runs in preview mode with sample items.
const URL_ = process.env.DATABASE_URL || process.env.POSTGRES_URL;
export const hasDb = Boolean(URL_ || process.env.PGLITE_DIR);
const SCHEMA = [
`create table if not exists sellers(id serial primary key, name text not null, shop text not null, phone text not null unique, pass text not null,
 district text not null, place text not null, fssai text not null default '', gst text not null default '', story text not null default '',
 status text not null default 'pending', created timestamptz not null default now())`,
`create table if not exists products(id serial primary key, seller_id int not null references sellers(id), name text not null, category text not null,
 unit text not null, amount int not null check(amount>0), mrp int not null default 0, ship int not null check(ship>=0), stock int not null default 0,
 made_to_order boolean not null default false, description text not null default '', video text not null default '', status text not null default 'pending',
 created timestamptz not null default now())`,
`create table if not exists photos(product_id int not null references products(id) on delete cascade, n int not null, mime text not null, data text not null, primary key(product_id,n))`,
`create table if not exists orders(id serial primary key, code text not null unique, seller_id int not null references sellers(id), product_id int not null references products(id),
 qty int not null, price int not null, ship int not null, commission int not null, buyer text not null, phone text not null, address text not null, pincode text not null,
 status text not null default 'new', courier text not null default '', tracking text not null default '', paid boolean not null default false, created timestamptz not null default now())`,
`create table if not exists reviews(order_id int primary key references orders(id), product_id int not null references products(id), stars int not null check(stars between 1 and 5), body text not null default '', name text not null, created timestamptz not null default now())`,
`create table if not exists settings(key text primary key, value text not null)`,
`alter table products add column if not exists sizes text not null default '[]'`,
`alter table products add column if not exists specs text not null default '{}'`,
`alter table products add column if not exists reason text not null default ''`,
`alter table categories add column if not exists food boolean not null default false`,
`alter table orders add column if not exists unit text not null default ''`,
`alter table orders add column if not exists pay text not null default 'cod'`,
`alter table orders add column if not exists note text not null default ''`,
`alter table orders add column if not exists complaint text not null default ''`,
`create table if not exists customers(id serial primary key, sub text not null unique, email text not null default '', name text not null default '', created timestamptz not null default now())`,
`create table if not exists addresses(id serial primary key, customer_id int not null references customers(id) on delete cascade, buyer text not null, phone text not null, address text not null, pincode text not null, created timestamptz not null default now())`,
`alter table orders add column if not exists customer_id int`,
`alter table customers add column if not exists photo text not null default ''`,
`alter table customers add column if not exists photo_v int not null default 0`,
`alter table addresses add column if not exists type text not null default 'home'`,
`alter table addresses add column if not exists house text not null default ''`,
`alter table addresses add column if not exists street text not null default ''`,
`alter table addresses add column if not exists area text not null default ''`,
`alter table addresses add column if not exists landmark text not null default ''`,
`alter table addresses add column if not exists city text not null default ''`,
`alter table addresses add column if not exists district text not null default ''`,
`alter table sellers add column if not exists customer_id int`,
`create unique index if not exists sellers_customer on sellers(customer_id)`,
`create table if not exists seller_kyc(seller_id int primary key references sellers(id) on delete cascade, whatsapp text not null default '', cats text not null default '[]', other_cat text not null default '',
 house text not null, pincode text not null, pan text not null, gst_type text not null, acc_name text not null, acc_no text not null, ifsc text not null, upi text not null default '', created timestamptz not null default now())`,
`create table if not exists seller_docs(seller_id int not null references sellers(id) on delete cascade, kind text not null, data text not null, primary key(seller_id,kind))`,
`alter table sellers add column if not exists reason text not null default ''`,
`create table if not exists categories(id serial primary key, ml text not null unique, en text not null default '', created timestamptz not null default now())`,
`alter table sellers add column if not exists pct int`,
`alter table sellers add column if not exists invite_email text not null default ''`,
`alter table sellers add column if not exists holiday boolean not null default false`,
`alter table products add column if not exists hidden boolean not null default false`,
`alter table orders add column if not exists packed boolean not null default false`,
`alter table orders add column if not exists delivered_at timestamptz`,
`alter table orders add column if not exists paid_at timestamptz`,
`alter table reviews add column if not exists reply text not null default ''`,
`alter table reviews add column if not exists hidden boolean not null default false`,
`create table if not exists returns(order_id int primary key references orders(id) on delete cascade, reason text not null, note text not null default '', want text not null default 'money', status text not null default 'asked', seller_note text not null default '', courier text not null default '', tracking text not null default '', created timestamptz not null default now(), updated timestamptz not null default now())`,
`create table if not exists return_photos(order_id int not null references returns(order_id) on delete cascade, n int not null, data text not null, primary key(order_id,n))`,
`alter table orders add column if not exists pay_id text not null default ''`,
`alter table orders add column if not exists refund_id text not null default ''`,
`alter table orders add column if not exists utr text not null default ''`,
`alter table orders add column if not exists complaint_done boolean not null default false`,
`create table if not exists checkouts(rzp_id text primary key, amount int not null, data text not null, customer_id int, created timestamptz not null default now())`,
`create table if not exists push_subs(endpoint text not null, role text not null, uid int not null, sub text not null, created timestamptz not null default now(), primary key(endpoint,role))`
];
let ready;
async function connect() {
  let run;
  if (process.env.PGLITE_DIR) {
    const { PGlite } = await import('@electric-sql/pglite');
    const db = new PGlite(process.env.PGLITE_DIR);
    run = async (t, p) => (await db.query(t, p)).rows;
  } else {
    const { Pool } = (await import('pg')).default;
    const pool = new Pool({ connectionString: URL_, max: 3 });
    run = async (t, p) => (await pool.query(t, p)).rows;
  }
  for (const s of SCHEMA) await run(s, []);
  return run;
}
export async function q(text, params = []) {
  globalThis.__rtokDb ||= connect().catch((e) => { globalThis.__rtokDb = null; throw e; });
  return (await globalThis.__rtokDb)(text, params);
}
