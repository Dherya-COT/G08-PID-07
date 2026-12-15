-- Reference data. Safe to run more than once (only inserts when the table is empty).
insert into class_sessions (weekday, title, start_time, room)
select * from (values
  (1::smallint, 'Data Structures',      '09:00'::time, 'Room 204'),
  (2::smallint, 'Database Management',  '11:00'::time, 'Lab 3'),
  (3::smallint, 'Operating Systems',    '10:00'::time, 'Room 108'),
  (4::smallint, 'Computer Networks',    '14:00'::time, 'Room 112'),
  (5::smallint, 'Mathematics',          '12:00'::time, 'Room 301')
) v(weekday,title,start_time,room)
where not exists (select 1 from class_sessions);

insert into clubs (name, description) values
  ('Robotics Society',      'Build robots, compete and learn together.'),
  ('Coding Club',           'Programming contests and peer learning.'),
  ('Photography Club',      'Photo walks, workshops and exhibitions.'),
  ('Entrepreneurship Cell', 'Startup ideas, pitches and networking.')
on conflict (name) do nothing;

insert into events (title, location, starts_at, description)
select * from (values
  ('Tech Innovation Meetup', 'Auditorium',      date_trunc('day', now()) + interval '3 days 15 hours', 'Talks and demos from student builders.'),
  ('Campus Music Night',     'Open Ground',     date_trunc('day', now()) + interval '4 days 18 hours', 'An evening of live student bands.'),
  ('Hackathon 2026',         'Innovation Lab',  date_trunc('day', now()) + interval '6 days 9 hours',  '24 hours to build something useful for campus.')
) v(title,location,starts_at,description)
where not exists (select 1 from events);

insert into alerts (title, body)
select * from (values
  ('Library extended hours',   'The central library will remain open until 10:00 PM this week.'),
  ('Shuttle service update',   'The 4:30 PM campus shuttle will depart from Gate 2 today.'),
  ('Water supply maintenance', 'Block B water supply maintenance is scheduled from 2:00–4:00 PM.')
) v(title,body)
where not exists (select 1 from alerts);
