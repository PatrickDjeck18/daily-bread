/*
  # Add user_id column to prayers table

  1. Changes
    - Add user_id column to prayers table
    - Add foreign key constraint to auth.users
    - Update RLS policies to use user_id
    - Add index for better performance

  2. Security
    - Enable RLS on prayers table
    - Add policies for authenticated users to manage their own prayers
*/

-- Add user_id column to prayers table
ALTER TABLE prayers 
ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_prayers_user_id ON prayers(user_id);

-- Drop existing RLS policies if they exist
DROP POLICY IF EXISTS "Users can view own prayers" ON prayers;
DROP POLICY IF EXISTS "Users can insert own prayers" ON prayers;
DROP POLICY IF EXISTS "Users can update own prayers" ON prayers;
DROP POLICY IF EXISTS "Users can delete own prayers" ON prayers;

-- Enable RLS on prayers table
ALTER TABLE prayers ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for user-specific access
CREATE POLICY "Users can view own prayers"
  ON prayers
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own prayers"
  ON prayers
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own prayers"
  ON prayers
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own prayers"
  ON prayers
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Update existing prayers to have a default user_id (optional - for existing data)
-- You may want to remove this if you don't have existing data or want to handle it differently
UPDATE prayers 
SET user_id = (SELECT id FROM auth.users LIMIT 1)
WHERE user_id IS NULL;