-- Sets the owner password for the /test page and the inbox on it.
-- 1. Replace  type-your-password-here  with a long password only you know (keep the quote marks).
-- 2. Paste this into Supabase > SQL Editor and run it. Run it again whenever you want to change the password.
-- Never put the real password in this file in the repository, in a chat, or anywhere else. Type it only here in Supabase and on the /test page.
insert into admin_key(id, h) values (1, encode(sha256(convert_to('type-your-password-here', 'utf8')), 'hex'))
on conflict (id) do update set h = excluded.h;
delete from admin_fails;
