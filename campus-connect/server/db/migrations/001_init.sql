-- Campus Connect — initial schema (PostgreSQL 13+)

create table users (
  id            integer generated always as identity primary key,
  name          text        not null check (char_length(name) between 2 and 80),
  email         text        not null check (char_length(email) <= 254),
  password_hash text        not null,
  course        text        not null default 'Computer Science Engineering',
  semester      text        not null default '2nd Semester',
  role          text        not null default 'student' check (role in ('student','admin')),
  created_at    timestamptz not null default now()
);
create unique index users_email_lower_uq on users (lower(email));

-- Global weekly timetable; users are linked to sessions through enrollments
create table class_sessions (
  id          integer generated always as identity primary key,
  weekday     smallint    not null check (weekday between 1 and 5), -- 1 = Monday
  title       text        not null,
  start_time  time        not null,
  room        text        not null
);

create table enrollments (
  user_id     integer not null references users(id) on delete cascade,
  session_id  integer not null references class_sessions(id) on delete cascade,
  primary key (user_id, session_id)
);

create table clubs (
  id          integer generated always as identity primary key,
  name        text not null unique,
  description text not null
);

create table club_members (
  club_id    integer not null references clubs(id) on delete cascade,
  user_id    integer not null references users(id) on delete cascade,
  joined_at  timestamptz not null default now(),
  primary key (club_id, user_id)
);
create index club_members_user_idx on club_members (user_id);

create table events (
  id          integer generated always as identity primary key,
  title       text        not null,
  location    text        not null,
  starts_at   timestamptz not null,
  description text
);
create index events_starts_at_idx on events (starts_at);

create table event_registrations (
  event_id    integer not null references events(id) on delete cascade,
  user_id     integer not null references users(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (event_id, user_id)
);
create index event_registrations_user_idx on event_registrations (user_id);

create table alerts (
  id          integer generated always as identity primary key,
  title       text        not null,
  body        text        not null,
  created_at  timestamptz not null default now()
);

create table alert_acks (
  alert_id    integer not null references alerts(id) on delete cascade,
  user_id     integer not null references users(id) on delete cascade,
  acked_at    timestamptz not null default now(),
  primary key (alert_id, user_id)
);

-- Housing ('room') and marketplace ('item') share one table
create table listings (
  id          integer generated always as identity primary key,
  kind        text        not null check (kind in ('room','item')),
  user_id     integer     not null references users(id) on delete cascade,
  title       text        not null check (char_length(title) between 3 and 120),
  details     text        not null check (char_length(details) between 5 and 1000),
  price_inr   integer     check (price_inr is null or price_inr >= 0),
  created_at  timestamptz not null default now()
);
create index listings_kind_created_idx on listings (kind, created_at desc);

create table listing_interests (
  listing_id  integer not null references listings(id) on delete cascade,
  user_id     integer not null references users(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (listing_id, user_id)
);

create table notifications (
  id          integer generated always as identity primary key,
  user_id     integer     not null references users(id) on delete cascade,
  title       text        not null,
  body        text        not null,
  read_at     timestamptz,
  created_at  timestamptz not null default now()
);
create index notifications_user_idx on notifications (user_id, created_at desc);

create table newsletter_subscribers (
  id          integer generated always as identity primary key,
  email       text        not null,
  created_at  timestamptz not null default now()
);
create unique index newsletter_email_lower_uq on newsletter_subscribers (lower(email));
