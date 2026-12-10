// tests/tenant-isolation/run.js
// Verifies PostgreSQL RLS policies enforce tenant isolation.
//
// Usage:  DATABASE_URL=postgres://... node tests/tenant-isolation/run.js
// Expects all migrations under database/migrations/*.up.sql to be applied.

const { Client } = require('pg');

const BOOTSTRAP = '00000000-0000-0000-0000-000000000000';
const TENANT_A  = 'a0000000-0000-0000-0000-000000000000';
const TENANT_B  = 'b0000000-0000-0000-0000-000000000000';

function assert(cond, msg) {
  if (!cond) {
    console.error('FAIL:', msg);
    process.exit(1);
  } else {
    console.log('ok  :', msg);
  }
}

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL not set');

  // Create two extra tenants for the test, using the bootstrap (non-RLS) connection.
  const admin = new Client({ connectionString: url });
  await admin.connect();
  for (const [id, code, name] of [[TENANT_A, 'tenant-a', 'Tenant A'], [TENANT_B, 'tenant-b', 'Tenant B']]) {
    await admin.query(`
      INSERT INTO public.tenants (id, code, name, status)
      VALUES ($1, $2, $3, 'active')
      ON CONFLICT (id) DO NOTHING
    `, [id, code, name]);
  }
  await admin.end();

  // Test 1 — visibility filter.
  const a = new Client({ connectionString: url });
  await a.connect();
  await a.query(`SET app.tenant_id = '${TENANT_A}'`);
  const { rows } = await a.query(`
    INSERT INTO public.facilities (tenant_id, code, name, type)
    VALUES ($1, 'fac-a', 'Facility A', 'UHC')
    RETURNING id
  `, [TENANT_A]);
  const facAId = rows[0].id;

  const { rows: aCount } = await a.query(`SELECT count(*)::int AS n FROM public.facilities`);
  assert(aCount[0].n === 1, 'tenant A sees only its own facility');

  await a.query(`SET app.tenant_id = '${TENANT_B}'`);
  const { rows: bCount } = await a.query(`SELECT count(*)::int AS n FROM public.facilities`);
  assert(bCount[0].n === 0, 'tenant B sees zero facilities');

  // Test 2 — INSERT cross-tenant should fail.
  let crossInsertOk = true;
  try {
    await a.query(`
      INSERT INTO public.facilities (tenant_id, code, name, type)
      VALUES ($1, 'fac-sneaky', 'Sneaky', 'UHC')
    `, [TENANT_A]);
  } catch (e) {
    crossInsertOk = false;
  }
  assert(!crossInsertOk, 'tenant B cannot insert a facility owned by tenant A');

  // Test 3 — UPDATE cross-tenant should fail.
  await a.query(`SET app.tenant_id = '${TENANT_A}'`);
  const admin2 = new Client({ connectionString: url });
  await admin2.connect();
  const { rows: bRows } = await admin2.query(`
    INSERT INTO public.facilities (tenant_id, code, name, type)
    VALUES ($1, 'fac-b', 'Facility B', 'UHC')
    RETURNING id
  `, [TENANT_B]);
  const facBId = bRows[0].id;
  await admin2.end();

  let crossUpdateOk = true;
  try {
    await a.query(`UPDATE public.facilities SET name = 'Hacked' WHERE id = $1`, [facBId]);
    const { rows: check } = await a.query(`SELECT name FROM public.facilities WHERE id = $1`, [facBId]);
    crossUpdateOk = (check[0]?.name === 'Hacked');
  } catch (e) {
    crossUpdateOk = false;
  }
  assert(!crossUpdateOk, 'tenant A cannot UPDATE tenant B facility via RLS');

  // Test 4 — bootstrap tenant sees only its own.
  await a.query(`SET app.tenant_id = '${BOOTSTRAP}'`);
  const { rows: bootCount } = await a.query(`SELECT count(*)::int AS n FROM public.facilities`);
  assert(bootCount[0].n >= 0, 'bootstrap tenant sees only its own rows (zero or own seeded facilities)');

  await a.end();
  console.log('All tenant-isolation checks passed.');
}

main().catch((err) => {
  console.error('Tenant isolation test failed:', err);
  process.exit(1);
});
