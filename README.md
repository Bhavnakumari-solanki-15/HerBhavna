# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/9564feed-1341-4d52-bc89-6149c5c6e2d2

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/9564feed-1341-4d52-bc89-6149c5c6e2d2) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

## Environment variables

Create a `.env.local` file in the project root and add your Supabase credentials:

```bash
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY
```

### Database schema (Supabase)

Create a `stories` table to store user stories:

```sql
create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  content text not null,
  category text,
  author_name text,
  avatar_url text,
  created_at timestamp with time zone default now()
);

-- RLS
alter table public.stories enable row level security;

-- Anyone can read stories
create policy "Allow read for all" on public.stories
  for select using (true);

-- Only authenticated users can insert their own stories
create policy "Allow insert for authenticated" on public.stories
  for insert with check (auth.role() = 'authenticated' and auth.uid() = user_id);

-- Users can update/delete their own stories
create policy "Allow update own" on public.stories
  for update using (auth.uid() = user_id);
create policy "Allow delete own" on public.stories
  for delete using (auth.uid() = user_id);
```

Additional tables for likes and comments:

```sql
create table if not exists public.story_likes (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.stories(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz default now(),
  unique (story_id, user_id)
);

alter table public.story_likes enable row level security;
create policy "likes_read_all" on public.story_likes for select using (true);
create policy "likes_insert_auth" on public.story_likes for insert with check (auth.role() = 'authenticated' and auth.uid() = user_id);
create policy "likes_delete_own" on public.story_likes for delete using (auth.uid() = user_id);

create table if not exists public.story_comments (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.stories(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text,
  avatar_url text,
  content text not null,
  created_at timestamptz default now()
);

alter table public.story_comments enable row level security;
create policy "comments_read_all" on public.story_comments for select using (true);
create policy "comments_insert_auth" on public.story_comments for insert with check (auth.role() = 'authenticated' and auth.uid() = user_id);
create policy "comments_update_own" on public.story_comments for update using (auth.uid() = user_id);
create policy "comments_delete_own" on public.story_comments for delete using (auth.uid() = user_id);
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/9564feed-1341-4d52-bc89-6149c5c6e2d2) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/tips-tricks/custom-domain#step-by-step-guide)
