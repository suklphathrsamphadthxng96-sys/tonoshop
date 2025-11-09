BLUE SHOP V24 - Full package (frontend + example Replit backend)

What is included:
- index.html, login.html, register.html, admin.html (frontend)
- style.css (theme)
- supabase.js (client; uses your anon key)
- script.js (frontend logic)
- server.js (example Node.js backend for Replit to safely use service_role key)
- package.json (for Replit)
- README.md (this file)

IMPORTANT setup steps (Supabase):
1) In Supabase SQL Editor, run this SQL to create tables (this schema matches the frontend):
   create extension if not exists "uuid-ossp";
   create table if not exists users (
     id uuid primary key default uuid_generate_v4(),
     name text unique not null,
     password_hash text not null,
     phone text,
     role text default 'user',
     created_at timestamptz default now()
   );
   create table if not exists products (
     id uuid primary key default uuid_generate_v4(),
     name text,
     description text,
     price numeric,
     image_url text,
     link_url text,
     created_at timestamptz default now()
   );
   create or replace view user_count as
   select count(*)::int as total_users from users;

2) In Supabase → Settings → API get Project URL and anon key. The client code already uses the Project URL and anon key you provided earlier.

3) Deploy backend (optional for secure admin):
   - If you use Replit, create a new Repl (Node.js), upload the files server.js and package.json.
   - In Replit: Tools → Secrets, add:
       SUPABASE_URL = https://vwpvhrgpnpdjxdmjzxea.supabase.co
       SERVICE_ROLE_KEY = <your service_role key from Supabase>
   - Run the Repl and note the URL (https://your-repl.<user>.repl.co).
   - Set API_ROOT variable in script.js to that URL to enable secure admin actions.

4) Security notes:
   - Do NOT expose your service_role key in frontend code.
   - Use Replit secrets or other serverless functions to keep it safe.

5) Admin default (for convenience):
   - Create admin by inserting into users and set role='admin' via SQL or use the Supabase dashboard.
