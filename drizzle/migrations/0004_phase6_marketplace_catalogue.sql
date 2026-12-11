create table public.marketplace_categories (
  slug text primary key,
  name text not null unique,
  sort_order integer not null default 100,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
grant select on public.marketplace_categories to anon, authenticated;
grant all on public.marketplace_categories to service_role;
alter table public.marketplace_categories enable row level security;
create policy "Active categories are public" on public.marketplace_categories
  for select to anon, authenticated using (active = true);

create table public.marketplace_listings (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text not null default '',
  author text not null,
  vendor_username text not null,
  description text not null default '',
  category_slug text not null references public.marketplace_categories(slug),
  price_cents integer not null default 0 check (price_cents >= 0),
  currency text not null default 'USD' check (currency = 'USD'),
  cover_hue integer not null default 260,
  cover_url text,
  preview_markdown text not null default '',
  pages integer not null default 0 check (pages >= 0),
  status text not null default 'draft' check (status in ('draft','pending','published','rejected','archived')),
  owner_id uuid,
  sales_count integer not null default 0 check (sales_count >= 0),
  rating_sum integer not null default 0 check (rating_sum >= 0),
  rating_count integer not null default 0 check (rating_count >= 0),
  rating_avg numeric generated always as (case when rating_count > 0 then round(rating_sum::numeric / rating_count, 2) else 0 end) stored,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.marketplace_listings to anon, authenticated;
grant all on public.marketplace_listings to service_role;
alter table public.marketplace_listings enable row level security;
create policy "Published listings are public" on public.marketplace_listings
  for select to anon using (status = 'published');
create policy "Readers see published listings and their own drafts" on public.marketplace_listings
  for select to authenticated using (status = 'published' or owner_id = (select auth.uid()));
create index marketplace_listings_status_published_idx on public.marketplace_listings (status, published_at desc);
create index marketplace_listings_category_idx on public.marketplace_listings (category_slug, status);
create index marketplace_listings_owner_idx on public.marketplace_listings (owner_id);
create index marketplace_listings_vendor_idx on public.marketplace_listings (vendor_username, status);

create table public.book_reviews (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.marketplace_listings(id) on delete cascade,
  user_id uuid not null,
  reviewer_name text not null,
  rating integer not null check (rating between 1 and 5),
  comment text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (listing_id, user_id)
);
grant select on public.book_reviews to anon, authenticated;
grant insert, update, delete on public.book_reviews to authenticated;
grant all on public.book_reviews to service_role;
alter table public.book_reviews enable row level security;
create policy "Reviews on published books are public" on public.book_reviews
  for select to anon using (exists (select 1 from public.marketplace_listings l where l.id = book_reviews.listing_id and l.status = 'published'));
create policy "Readers see public reviews and their own" on public.book_reviews
  for select to authenticated using (user_id = (select auth.uid()) or exists (select 1 from public.marketplace_listings l where l.id = book_reviews.listing_id and l.status = 'published'));
create policy "Readers review published books" on public.book_reviews
  for insert to authenticated with check (user_id = (select auth.uid()) and exists (select 1 from public.marketplace_listings l where l.id = book_reviews.listing_id and l.status = 'published'));
create policy "Readers edit their own reviews" on public.book_reviews
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Readers delete their own reviews" on public.book_reviews
  for delete to authenticated using (user_id = (select auth.uid()));
create index book_reviews_user_idx on public.book_reviews (user_id);

create or replace function public.refresh_listing_rating() returns trigger
language plpgsql security definer set search_path = public
as $$
declare target uuid;
begin
  target := case when TG_OP = 'DELETE' then old.listing_id else new.listing_id end;
  update public.marketplace_listings l
     set rating_sum = coalesce((select sum(rating)::int from public.book_reviews where listing_id = target), 0),
         rating_count = coalesce((select count(*)::int from public.book_reviews where listing_id = target), 0)
   where l.id = target;
  return null;
end $$;
revoke execute on function public.refresh_listing_rating() from public, anon, authenticated;
create trigger book_reviews_rating_trigger after insert or update or delete on public.book_reviews
  for each row execute function public.refresh_listing_rating();

create table public.favourites (
  user_id uuid not null,
  listing_id uuid not null references public.marketplace_listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);
grant select, insert, delete on public.favourites to authenticated;
grant all on public.favourites to service_role;
alter table public.favourites enable row level security;
create policy "Readers manage their own favourites" on public.favourites
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create index favourites_listing_idx on public.favourites (listing_id);

create table public.cart_items (
  user_id uuid not null,
  listing_id uuid not null references public.marketplace_listings(id) on delete cascade,
  added_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);
grant select, insert, update, delete on public.cart_items to authenticated;
grant all on public.cart_items to service_role;
alter table public.cart_items enable row level security;
create policy "Readers manage their own basket" on public.cart_items
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create index cart_items_listing_idx on public.cart_items (listing_id);

create table public.library_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  listing_id uuid not null references public.marketplace_listings(id) on delete cascade,
  source text not null default 'purchase' check (source in ('purchase','gift','free','sample')),
  receipt_url text,
  acquired_at timestamptz not null default now(),
  unique (user_id, listing_id)
);
grant select on public.library_entries to authenticated;
grant all on public.library_entries to service_role;
alter table public.library_entries enable row level security;
create policy "Readers see their own library" on public.library_entries
  for select to authenticated using (user_id = (select auth.uid()));
create index library_entries_user_idx on public.library_entries (user_id, acquired_at desc);

insert into public.marketplace_categories (slug, name, sort_order) values
  ('business','Business',1),
  ('technology','Technology',2),
  ('education','Education',3),
  ('health-and-wellness','Health and wellness',4),
  ('finance','Finance',5),
  ('self-development','Self-development',6),
  ('fiction','Fiction',7),
  ('lifestyle','Lifestyle',8),
  ('marketing','Marketing',9),
  ('religion-and-spirituality','Religion and spirituality',10);

insert into public.marketplace_listings (slug, title, subtitle, author, vendor_username, description, category_slug, price_cents, cover_hue, preview_markdown, pages, status, sales_count, published_at) values
  ('the-balcony-garden','The Balcony Garden','A season-by-season guide to growing green in small spaces','Amara Osei','amara-osei','A thoughtful guide to growing a little more green in the spaces we call home, from a single windowsill herb to a full balcony harvest.','lifestyle',799,140,'The first tomato I ever killed was a gift.

It arrived in a paper bag with a hand-written note: water me when the soil turns pale. I watered it every evening anyway, and by the second week it had dropped every leaf it owned. That plant taught me more than any book I had read about gardening, which is why this book starts with the mistakes rather than the triumphs.

A balcony is not a small garden. It is a different garden, with its own weather, its own light and its own schedule. Once you stop treating it as a limitation, the whole thing opens up.','96','published',412,'2026-09-14 09:00:00+00'),
  ('quiet-leadership','Quiet Leadership','Leading with intention, listening deeply and building trust','Daniel Ferro','daniel-ferro','A fresh perspective on leading with intention, listening deeply and building trust in teams that never meet in the same room.','business',1200,250,'The loudest person in the room is rarely the one leading it.

I spent the first decade of my career trying to be the person who answered every question. It took a team of eleven people, two failed launches and one very honest conversation to learn that the job is not to have the answer. The job is to make the answer findable.

Quiet leadership is not about volume. It is about attention.','184','published',980,'2026-08-02 11:30:00+00'),
  ('spice-roads','Spice Roads','Stories, traditions and everyday rituals behind a world of flavour','Leila Haddad','leila-haddad','Discover the stories, traditions and everyday rituals behind a world of flavour, from market stalls and family kitchens to the trade routes that carried them.','lifestyle',950,40,'Every kitchen I have grown up in kept its spices in tins, and every tin had a story attached to it.

This book is a collection of those stories, gathered from markets, family kitchens and the trade routes that carried them. It is not a cookbook, though there are recipes. It is a book about why we keep feeding each other.','132','published',260,'2026-10-06 08:15:00+00'),
  ('code-for-curious-minds','Code for Curious Minds','An approachable first step into the world of software','Tomás Reyes','tomas-reyes','An approachable starting point for curious people exploring the world of code, with no prior experience and no jargon required.','technology',1499,200,'You do not need to be good at maths to write software. You need to be comfortable being wrong in small, cheap ways.

Every program you will ever write is a series of guesses, checked. The people who seem to have a gift for this are simply faster at checking, and less upset about being wrong.

So we will start with a guess.','240','published',730,'2026-07-21 14:00:00+00'),
  ('small-money-big-plans','Small Money, Big Plans','Building an intentional relationship with money','Grace Mensah','grace-mensah','Build a more intentional relationship with money, one small step at a time, without spreadsheets that make you feel behind.','finance',699,90,'Most money advice assumes you already have money to advise about.

This book assumes the opposite. It assumes you are starting from a small, irregular amount and would like it to become something you can plan around. That is a different skill, and it can be learned.','110','published',540,'2026-11-01 10:00:00+00'),
  ('the-focus-habit','The Focus Habit','Reclaiming attention in a world designed to take it','Nadia Kelleher','nadia-kelleher','A practical, honest system for reclaiming attention when every app in your pocket is competing for it.','self-development',899,300,'Attention is not a personality trait. It is a budget.

The reason you cannot finish the thing you started is not that you lack discipline. It is that seventeen other people have already spent your morning for you, and you were never asked.','128','published',655,'2026-09-30 07:45:00+00'),
  ('night-shift-and-other-stories','Night Shift and Other Stories','Nine stories about people who work while the city sleeps','Ibrahim Diallo','ibrahim-diallo','Nine stories about people who work while the city sleeps, from the night nurse to the last taxi driver home.','fiction',599,220,'The radio said 3:12 and the road was empty in the way that only a city at 3:12 can be empty.

She had learned to read the hour by the traffic lights. At midnight they still changed for cars. By three they changed for nobody, and she kept driving through them anyway, out of habit, out of respect for the version of herself that had once waited for them.','156','published',180,'2026-10-24 19:20:00+00'),
  ('teach-it-forward','Teach It Forward','A practical framework for designing learning that sticks','Adaeze Nwosu','adaeze-nwosu','A practical framework for designing learning that sticks, whether you teach a classroom of forty or one person at a kitchen table.','education',1799,170,'Teaching is not the transfer of information. It is the design of a situation in which someone can notice something for themselves.

When I started, I wrote down everything I knew and read it aloud. My students were polite and learned almost nothing. The change came when I stopped explaining and started arranging.','268','published',320,'2026-06-18 13:10:00+00'),
  ('the-whole-food-kitchen','The Whole Food Kitchen','Simple meals built on ingredients you can pronounce','Sofia Marchetti','sofia-marchetti','Simple meals built on ingredients you can pronounce, with a week of plans for people who cook on weeknights, not weekends.','health-and-wellness',1099,100,'The shortest ingredient list in my kitchen belongs to the food I eat most often.

I used to think eating well meant a longer list. Now it means a shorter one, repeated.','176','published',470,'2026-08-27 17:00:00+00'),
  ('launch-and-listen','Launch and Listen','Ship early, learn faster and earn attention you keep','Marcus Bell','marcus-bell','A working method for launching small, learning fast and earning attention that survives the launch week.','marketing',1299,20,'Nobody cares about your launch for the same reason nobody cared about your draft: you are early.

The useful question is not how to make people care sooner. It is what you will do with the twelve people who do.','152','published',610,'2026-11-12 09:30:00+00'),
  ('the-quiet-hours','The Quiet Hours','A short guide to prayer, rest and paying attention','Ruth Adeyemi','ruth-adeyemi','A short, gentle guide to prayer, rest and paying attention for people whose days are louder than they would like.','religion-and-spirituality',799,280,'I was taught that the right time to pray was early, and that the early morning was a reward for the disciplined.

It took me years to admit I was not disciplined. What I was was tired. The change came when I stopped trying to earn the quiet and simply sat in it for ten minutes.','118','published',290,'2026-09-08 06:00:00+00'),
  ('remote-and-thriving','Remote and Thriving','Building a working life without the office','Elena Petrova','elena-petrova','A field guide to building a working life without the office: boundaries, tools, and the habits that keep a remote team close.','business',1099,210,'The office was never the place where the work happened. It was the place where the work was visible.

Once you can make your work visible on purpose, the building becomes optional.','148','published',380,'2026-10-15 12:00:00+00');

insert into public.book_reviews (listing_id, user_id, reviewer_name, rating, comment)
  select l.id, gen_random_uuid(), r.name, r.rating, r.comment
  from (values
    ('quiet-leadership','Tolu A.',5,'The chapter on listening changed how I run our weekly meeting.'),
    ('quiet-leadership','Marta K.',4,'Practical and short. I wanted more on remote teams.'),
    ('the-balcony-garden','Ines D.',5,'Finally a guide that assumes I have four square metres, not a yard.'),
    ('code-for-curious-minds','Sam P.',5,'The first book that made me finish a project instead of a tutorial.'),
    ('small-money-big-plans','Yara H.',4,'Calm, useful, no lectures. The plans section is the best part.'),
    ('the-focus-habit','Ben O.',4,'Short enough to finish in one evening, sharp enough to act on.'),
    ('night-shift-and-other-stories','Chidi N.',5,'The title story stayed with me for a week.'),
    ('teach-it-forward','Aisha B.',5,'I use the arranging framework with my students every week now.'),
    ('the-whole-food-kitchen','Lena V.',4,'Weeknight plans that actually work. Wish there were more.'),
    ('launch-and-listen','Kwame S.',5,'The twelve-people idea reframed my whole launch.'),
    ('the-quiet-hours','Noor F.',5,'Gentle and unhurried. I read it in sittings of ten minutes.'),
    ('remote-and-thriving','Piotr W.',4,'Good on boundaries, light on tools, which suited me fine.')
  ) as r(slug, name, rating, comment)
  join public.marketplace_listings l on l.slug = r.slug;