create table if not exists rooms (
  id text primary key,
  revision bigint not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists surveys (
  room_id text not null,
  id text not null,
  payload text not null,
  updated_at timestamptz not null default now(),
  primary key (room_id, id)
);

create index if not exists surveys_room_idx on surveys (room_id, updated_at desc);

create table if not exists survey_photos (
  room_id text not null,
  id text not null,
  survey_id text not null,
  data text not null,
  primary key (room_id, id)
);

create index if not exists survey_photos_survey_idx on survey_photos (room_id, survey_id);
