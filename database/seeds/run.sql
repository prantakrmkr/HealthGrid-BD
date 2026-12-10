-- Run all seed files in order.
-- Usage: psql -f database/seeds/run.sql $DATABASE_URL
\set ON_ERROR_STOP on
\i database/seeds/0001-bootstrap-tenant.sql
\i database/seeds/0003-demo-facility.sql
