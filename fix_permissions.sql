CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

GRANT USAGE ON SCHEMA public TO anon, authenticated, postgres, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, postgres, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, postgres, service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated, postgres, service_role;

ALTER TABLE IF EXISTS "households" DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "members" DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "recurring_expenses" DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "monthly_bills" DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "settlements" DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "credit_cards" DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "card_transactions" DISABLE ROW LEVEL SECURITY;

NOTIFY pgrst, 'reload schema';
