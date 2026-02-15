-- Create a table for bookmarks
create table bookmarks (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  url text not null,
  title text not null
);

-- Set up Row Level Security (RLS)
alter table bookmarks enable row level security;

-- Create policies
create policy "Users can view their own bookmarks" on bookmarks for select using ( auth.uid() = user_id );
create policy "Users can insert their own bookmarks" on bookmarks for insert with check ( auth.uid() = user_id );
create policy "Users can update their own bookmarks" on bookmarks for update using ( auth.uid() = user_id );
create policy "Users can delete their own bookmarks" on bookmarks for delete using ( auth.uid() = user_id );

-- Enable Realtime for the bookmarks table
-- 1. Ensure the publication exists
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    CREATE PUBLICATION supabase_realtime;
  END IF;
END $$;

-- 2. Add the table to the publication (if not already added)
-- Note: If it's already added, this might throw a warning which is fine
ALTER PUBLICATION supabase_realtime ADD TABLE bookmarks;

-- 3. Set replica identity to FULL so that DELETE and UPDATE events contain all data
ALTER TABLE public.bookmarks REPLICA IDENTITY FULL;