-- Enable RLS
ALTER TABLE households ENABLE ROW LEVEL SECURITY;
ALTER TABLE members ENABLE ROW LEVEL SECURITY;

-- Households policies
CREATE POLICY "Users can see their own household"
ON households FOR SELECT
USING (
  id IN (
    SELECT household_id FROM members WHERE user_id = auth.uid()::text
  )
);

CREATE POLICY "Anyone can create a household"
ON households FOR INSERT
WITH CHECK (true);

CREATE POLICY "Admins can update their household"
ON households FOR UPDATE
USING (
  id IN (
    SELECT household_id FROM members 
    WHERE user_id = auth.uid()::text AND role = 'ADMIN'
  )
);

-- Members policies
CREATE POLICY "Members are visible to fellow household members"
ON members FOR SELECT
USING (
  household_id IN (
    SELECT household_id FROM members WHERE user_id = auth.uid()::text
  )
);

CREATE POLICY "Users can join a household"
ON members FOR INSERT
WITH CHECK (
  user_id = auth.uid()::text
);
