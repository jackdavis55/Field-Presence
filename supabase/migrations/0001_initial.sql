create table disciplines (
 id uuid primary key default gen_random_uuid(), name text not null unique, active boolean not null default true,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table managers (
 id uuid primary key default gen_random_uuid(), name text not null, discipline_id uuid not null references disciplines,
 active boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table reference_items (
 id uuid primary key default gen_random_uuid(), kind text not null check (kind in ('group','area','process','theme')),
 name text not null, active boolean not null default true, sort_order integer not null default 0, unique(kind,name),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table engagements (
 id uuid primary key default gen_random_uuid(), title text not null check (btrim(title)<>''), lead_manager_id uuid not null references managers,
 status text not null check (status in ('planned','in_progress','completed','cancelled')),
 engagement_origin text not null check (engagement_origin in ('planned','unplanned')),
 host_notified boolean, actual_time_approximate boolean not null default false,
 planned_start timestamptz, planned_end timestamptz, actual_start timestamptz, actual_end timestamptz,
 group_id uuid references reference_items, area_id uuid references reference_items, process_id uuid references reference_items,
 activity text, purposes text[] not null, preparation text, expectations text, prior_engagement_id uuid references engagements,
 description text, outcomes text, workforce_feedback text, intervention text, reflection text, recommendations text, no_action_reason text,
 cancel_reason text, completed_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 check (num_nonnulls(group_id,area_id,process_id,nullif(btrim(activity),''))>0),
 check (cardinality(purposes)>0 and purposes <@ array['Strategy and policy communication','Listening','Recognition','Coaching','Condition identification','Process learning','Role modelling']),
 check ((engagement_origin='planned' and planned_start is not null and planned_end>planned_start and planned_end is not null)
     or (engagement_origin='unplanned' and planned_start is null and planned_end is null and status<>'planned' and actual_start is not null)),
 check (actual_end is null or (actual_start is not null and actual_end>actual_start)),
 check (status<>'completed' or (actual_start is not null and (engagement_origin='unplanned' or actual_end is not null)
   and coalesce(btrim(description),'')<>'' and coalesce(btrim(outcomes),'')<>'' and coalesce(btrim(reflection),'')<>''
   and (coalesce(btrim(recommendations),'')<>'' or coalesce(btrim(no_action_reason),'')<>''))),
 check (status<>'cancelled' or coalesce(btrim(cancel_reason),'')<>'')
);
create table engagement_participants (
 engagement_id uuid not null references engagements, manager_id uuid not null references managers, primary key(engagement_id,manager_id)
);
create table observations (
 id uuid primary key default gen_random_uuid(), engagement_id uuid not null references engagements,
 type text not null check (type in ('good practice','adverse condition','behaviour/coaching','organisational barrier','workforce suggestion','neutral learning')),
 theme_id uuid references reference_items, context text, facts text not null check (btrim(facts)<>''), interpretation text, response text,
 urgency text not null check (urgency in ('routine','prompt','immediate')), escalation_note text, escalation_reference text,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table follow_ups (
 id uuid primary key default gen_random_uuid(), engagement_id uuid not null references engagements, observation_id uuid references observations,
 owner_id uuid not null references managers, route text not null check (route in ('local improvement','condition report','work request','corrective action','recognition','other')),
 description text not null check(btrim(description)<>''), due_date date not null, status text not null check (status in ('open','in_progress','referred','closed')),
 external_system text, external_reference text, outcome text, verification text, feedback text, closed_at timestamptz,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 check (status<>'referred' and (status<>'closed' or route not in ('condition report','work request','corrective action'))
    or (coalesce(btrim(external_system),'')<>'' and coalesce(btrim(external_reference),'')<>'')),
 check (status<>'closed' or (coalesce(btrim(outcome),'')<>'' and coalesce(btrim(verification),'')<>'' and coalesce(btrim(feedback),'')<>''))
);
create table group_engagement_targets (
 id uuid primary key default gen_random_uuid(), group_id uuid not null references reference_items,
 month_start date not null check (extract(day from month_start)=1), healthy_count integer not null check (healthy_count>=0),
 rationale text not null check (btrim(rationale)<>''), updated_by_manager_id uuid not null references managers,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(group_id,month_start)
);
create table history (
 id uuid primary key default gen_random_uuid(), entity_type text not null, entity_id uuid not null,
 actor_manager_id uuid references managers, event text not null, reason text, before_data jsonb, after_data jsonb,
 created_at timestamptz not null default now()
);
create function stamp_update() returns trigger language plpgsql set search_path=public as $$
begin new.updated_at := clock_timestamp(); return new; end $$;
do $$
declare t text;
begin
 foreach t in array array['disciplines','managers','reference_items','engagements','observations','follow_ups','group_engagement_targets'] loop
  execute format('create trigger stamp before update on %I for each row execute function stamp_update()',t);
 end loop;
 foreach t in array array['disciplines','managers','reference_items','engagements','engagement_participants','observations','follow_ups','group_engagement_targets','history'] loop
  execute format('alter table %I enable row level security',t);
  execute format('revoke all on %I from anon, authenticated',t);
  execute format('grant select, insert, update, delete on %I to service_role',t);
 end loop;
end $$;
do $$
declare pair text[];
begin
 foreach pair slice 1 in array array[
 ['managers','discipline_id'],['engagements','status, planned_start'],['engagements','actual_start'],['engagements','planned_start'],
 ['engagements','lead_manager_id'],['engagements','engagement_origin, actual_start'],['engagements','group_id'],['engagements','area_id'],
 ['engagements','process_id'],['engagements','prior_engagement_id'],['engagement_participants','manager_id'],['observations','engagement_id'],
 ['observations','theme_id'],['observations','type'],['follow_ups','engagement_id'],['follow_ups','observation_id'],['follow_ups','owner_id'],
 ['follow_ups','status, due_date'],['follow_ups','due_date'],['history','actor_manager_id'],['history','entity_type, entity_id, created_at'],
 ['group_engagement_targets','updated_by_manager_id']
 ] loop execute format('create index on %I (%s)',pair[1],pair[2]); end loop;
end $$;
create function verify_reference(id uuid, expected text) returns void language plpgsql set search_path=public as $$
begin
 if id is not null and not exists(select 1 from reference_items r where r.id=verify_reference.id and r.kind=expected) then
  raise exception 'Invalid % reference.',expected;
 end if;
end $$;
create function verify_links() returns trigger language plpgsql set search_path=public as $$
begin
 case tg_table_name
 when 'engagements' then
  perform verify_reference(new.group_id,'group');
  perform verify_reference(new.area_id,'area');
  perform verify_reference(new.process_id,'process');
  if new.prior_engagement_id=new.id then raise exception 'An engagement cannot link to itself.'; end if;
  if new.actual_start>now() or new.actual_end>now() then raise exception 'Actual times cannot be in the future.'; end if;
 when 'observations' then perform verify_reference(new.theme_id,'theme');
 when 'group_engagement_targets' then perform verify_reference(new.group_id,'group');
 when 'follow_ups' then
  if new.observation_id is not null and not exists(select 1 from observations where id=new.observation_id and engagement_id=new.engagement_id) then
   raise exception 'Choose an observation from this engagement.';
  end if;
 end case;
 return new;
end $$;
do $$
declare t text;
begin
 foreach t in array array['engagements','observations','group_engagement_targets','follow_ups'] loop
  execute format('create trigger verify_links before insert or update on %I for each row execute function verify_links()',t);
 end loop;
end $$;
create function save_engagement(record_id uuid, version timestamptz, actor uuid, data jsonb, participants uuid[], notes jsonb, change_reason text)
returns uuid language plpgsql set search_path=public as $$
declare previous engagements; next_row engagements; note jsonb; saved_id uuid; before_snapshot jsonb;
begin
 if not exists(select 1 from managers where id=actor and active) then raise exception 'Select an active demo manager.'; end if;
 if record_id is not null then
  select * into previous from engagements where id=record_id for update;
  if not found or previous.updated_at is distinct from version then raise exception 'Record changed. Reload before trying again.'; end if;
  before_snapshot := to_jsonb(previous) || jsonb_build_object('participants',(select jsonb_agg(manager_id) from engagement_participants where engagement_id=record_id),'observations',(select jsonb_agg(to_jsonb(o)) from observations o where engagement_id=record_id));
 end if;
 next_row := jsonb_populate_record(null::engagements,data);
 if record_id is null and next_row.status not in ('planned','in_progress','completed') then raise exception 'Invalid initial status.'; end if;
 if previous.status is not null and previous.status<>next_row.status and not (
  (previous.status='planned' and next_row.status in ('in_progress','completed','cancelled')) or
  (previous.status='in_progress' and next_row.status in ('completed','cancelled')) or
  (previous.status='completed' and next_row.status='in_progress' and coalesce(btrim(change_reason),'')<>'')
 ) then raise exception 'Invalid status transition or missing reason.'; end if;
 if previous.status='cancelled' then raise exception 'Cancelled engagements are read-only.'; end if;
 if previous.status='completed' and next_row.status='completed' and coalesce(btrim(change_reason),'')='' then raise exception 'Enter a reason to amend a completed engagement.'; end if;
 if previous.engagement_origin<>next_row.engagement_origin and coalesce(btrim(change_reason),'')='' then raise exception 'Enter a reason for correcting the origin.'; end if;
 if next_row.status='completed' and exists(select 1 from jsonb_array_elements(notes) n where n->>'urgency'='immediate' and coalesce(btrim(n->>'escalation_note'),'')='') then
  raise exception 'Record escalation or why it was not applicable for immediate concerns.';
 end if;
 saved_id := coalesce(record_id,gen_random_uuid());
 next_row.id := saved_id;
 next_row.created_at := coalesce(previous.created_at,now());
 next_row.updated_at := clock_timestamp();
 next_row.completed_at := case when next_row.status='completed' then coalesce(previous.completed_at,now()) else previous.completed_at end;
 if record_id is null then insert into engagements select (next_row).*;
 else
  update engagements set
   (title,lead_manager_id,status,engagement_origin,host_notified,actual_time_approximate,planned_start,planned_end,actual_start,actual_end,
    group_id,area_id,process_id,activity,purposes,preparation,expectations,prior_engagement_id,description,outcomes,workforce_feedback,
    intervention,reflection,recommendations,no_action_reason,cancel_reason,completed_at)
   =(next_row.title,next_row.lead_manager_id,next_row.status,next_row.engagement_origin,next_row.host_notified,next_row.actual_time_approximate,
     next_row.planned_start,next_row.planned_end,next_row.actual_start,next_row.actual_end,next_row.group_id,next_row.area_id,next_row.process_id,
     next_row.activity,next_row.purposes,next_row.preparation,next_row.expectations,next_row.prior_engagement_id,next_row.description,next_row.outcomes,
     next_row.workforce_feedback,next_row.intervention,next_row.reflection,next_row.recommendations,next_row.no_action_reason,next_row.cancel_reason,next_row.completed_at)
  where id=saved_id;
 end if;
 delete from engagement_participants where engagement_id=saved_id;
 insert into engagement_participants select distinct saved_id,m from unnest(participants) m where m<>next_row.lead_manager_id;
 for note in select * from jsonb_array_elements(notes) loop
  if nullif(note->>'id','') is null then
   insert into observations(engagement_id,type,theme_id,context,facts,interpretation,response,urgency,escalation_note,escalation_reference)
   values(saved_id,note->>'type',(note->>'theme_id')::uuid,note->>'context',note->>'facts',note->>'interpretation',note->>'response',note->>'urgency',note->>'escalation_note',note->>'escalation_reference');
  else
   update observations set (type,theme_id,context,facts,interpretation,response,urgency,escalation_note,escalation_reference)=
    (note->>'type',(note->>'theme_id')::uuid,note->>'context',note->>'facts',note->>'interpretation',note->>'response',note->>'urgency',note->>'escalation_note',note->>'escalation_reference')
   where id=(note->>'id')::uuid and engagement_id=saved_id;
   if not found then raise exception 'Invalid observation.'; end if;
  end if;
 end loop;
 if exists(select 1 from observations where engagement_id=saved_id and urgency='immediate' and coalesce(btrim(escalation_note),'')='')
   and next_row.status='completed' then raise exception 'Record escalation or why it was not applicable for immediate concerns.'; end if;
 insert into history(entity_type,entity_id,actor_manager_id,event,reason,before_data,after_data)
 values('engagement',saved_id,actor,case when record_id is null then 'Created · '||next_row.status
   when previous.engagement_origin<>next_row.engagement_origin then 'Origin corrected'
   when previous.status<>next_row.status then next_row.status else 'Edited' end,change_reason,before_snapshot,
   (select to_jsonb(e) from engagements e where e.id=saved_id) || jsonb_build_object('participants',participants,'observations',(select jsonb_agg(to_jsonb(o)) from observations o where engagement_id=saved_id)));
 return saved_id;
end $$;

create function save_follow_up(record_id uuid, version timestamptz, actor uuid, data jsonb, change_reason text)
returns uuid language plpgsql set search_path=public as $$
declare previous follow_ups; next_row follow_ups;
begin
 if not exists(select 1 from managers where id=actor and active) then raise exception 'Select an active demo manager.'; end if;
 next_row := jsonb_populate_record(null::follow_ups,data);
 if record_id is null then
  if next_row.status<>'open' then raise exception 'New follow-ups must be open.'; end if;
  next_row.id:=gen_random_uuid(); next_row.created_at:=now(); next_row.updated_at:=now();
  insert into follow_ups select (next_row).*;
 else
  select * into previous from follow_ups where id=record_id for update;
  if not found or previous.updated_at is distinct from version then raise exception 'Record changed. Reload before trying again.'; end if;
  if previous.engagement_id<>next_row.engagement_id or previous.observation_id is distinct from next_row.observation_id then raise exception 'The source cannot change.'; end if;
  if previous.status<>next_row.status and not (
   (previous.status='open' and next_row.status='in_progress') or
   (previous.status='in_progress' and next_row.status in ('referred','closed')) or
   (previous.status='referred' and next_row.status='closed') or
   (previous.status='closed' and next_row.status='open' and coalesce(btrim(change_reason),'')<>'')
  ) then raise exception 'Invalid follow-up transition or missing reopening reason.'; end if;
  next_row.id:=record_id;
  update follow_ups set (owner_id,route,description,due_date,status,external_system,external_reference,outcome,verification,feedback,closed_at)=
   (next_row.owner_id,next_row.route,next_row.description,next_row.due_date,next_row.status,next_row.external_system,next_row.external_reference,
    next_row.outcome,next_row.verification,next_row.feedback,case when next_row.status='closed' then coalesce(previous.closed_at,now()) end)
  where id=record_id;
 end if;
 insert into history(entity_type,entity_id,actor_manager_id,event,reason,before_data,after_data)
 values('follow_up',next_row.id,actor,next_row.status,change_reason,to_jsonb(previous),(select to_jsonb(f) from follow_ups f where f.id=next_row.id));
 return next_row.id;
end $$;

create function save_target(target_group uuid, target_month date, target_count integer, target_reason text, actor uuid, version timestamptz)
returns uuid language plpgsql set search_path=public as $$
declare previous group_engagement_targets; saved group_engagement_targets;
begin
 if not exists(select 1 from managers where id=actor and active) then raise exception 'Select an active demo manager.'; end if;
 select * into previous from group_engagement_targets where group_id=target_group and month_start=target_month for update;
 if previous.updated_at is distinct from version then raise exception 'Target changed. Reload before trying again.'; end if;
 if previous.id is null then
  insert into group_engagement_targets(group_id,month_start,healthy_count,rationale,updated_by_manager_id)
  values(target_group,target_month,target_count,target_reason,actor) returning * into saved;
 else
  update group_engagement_targets set healthy_count=target_count,rationale=target_reason,updated_by_manager_id=actor
  where id=previous.id returning * into saved;
 end if;
 insert into history(entity_type,entity_id,actor_manager_id,event,reason,before_data,after_data)
 values('target',saved.id,actor,'Reference saved',target_reason,to_jsonb(previous),to_jsonb(saved));
 return saved.id;
end $$;

create function copy_targets(target_month date, actor uuid) returns integer language plpgsql set search_path=public as $$
declare copied integer;
begin
 if not exists(select 1 from managers where id=actor and active) then raise exception 'Select an active demo manager.'; end if;
 with added as (
  insert into group_engagement_targets(group_id,month_start,healthy_count,rationale,updated_by_manager_id)
  select t.group_id,target_month,t.healthy_count,'Copied from '||to_char(t.month_start,'YYYY-MM')||': '||t.rationale,actor
  from group_engagement_targets t join reference_items r on r.id=t.group_id and r.active
  where t.month_start=(target_month-interval '1 month')::date
  on conflict(group_id,month_start) do nothing returning *
 )
 insert into history(entity_type,entity_id,actor_manager_id,event,reason,after_data)
 select 'target',id,actor,'Reference copied',rationale,to_jsonb(added) from added;
 get diagnostics copied = row_count;
 return copied;
end $$;

create function search_learning(term text, since timestamptz, until_date timestamptz, discipline uuid, work_group uuid, area uuid,
 origin text, theme uuid, observation_type text, page_number integer)
returns setof engagements language sql stable set search_path=public as $$
 select e.* from engagements e join managers m on m.id=e.lead_manager_id
 where e.status='completed'
 and (since is null or e.actual_start>=since) and (until_date is null or e.actual_start<until_date)
 and (discipline is null or m.discipline_id=discipline) and (work_group is null or e.group_id=work_group)
 and (area is null or e.area_id=area) and (origin is null or e.engagement_origin=origin)
 and ((theme is null and observation_type is null) or exists (
  select 1 from observations o where o.engagement_id=e.id and (theme is null or o.theme_id=theme)
   and (observation_type is null or o.type=observation_type)))
 and (coalesce(term,'')='' or strpos(lower(concat_ws(' ',e.title,e.description,e.outcomes,e.workforce_feedback,e.reflection,e.recommendations)),lower(term))>0
 or exists(select 1 from observations o where o.engagement_id=e.id and strpos(lower(concat_ws(' ',o.facts,o.interpretation,o.context)),lower(term))>0))
 order by e.actual_start desc,e.id limit 26 offset (greatest(page_number,1)-1)*25
$$;

create function coverage_counts(since timestamptz, until_date timestamptz, tz text)
returns table(month text, group_id uuid, origin text, series text, total integer)
language sql stable set search_path=public as $$
 select to_char(actual_start at time zone tz,'YYYY-MM'),group_id,engagement_origin,'actual',count(*)::int
 from engagements where status='completed' and actual_start>=since and actual_start<until_date
 group by 1,2,3
 union all
 select to_char(planned_start at time zone tz,'YYYY-MM'),group_id,engagement_origin,'scheduled',count(*)::int
 from engagements where status in ('planned','in_progress') and engagement_origin='planned'
 and planned_start>=since and planned_start<until_date
 group by 1,2,3
$$;

revoke execute on function stamp_update(),verify_reference(uuid,text),verify_links(),
 save_engagement(uuid,timestamptz,uuid,jsonb,uuid[],jsonb,text),save_follow_up(uuid,timestamptz,uuid,jsonb,text),
 save_target(uuid,date,integer,text,uuid,timestamptz),copy_targets(date,uuid),
 search_learning(text,timestamptz,timestamptz,uuid,uuid,uuid,text,uuid,text,integer),coverage_counts(timestamptz,timestamptz,text)
 from public,anon,authenticated;
grant execute on function stamp_update(),verify_reference(uuid,text),verify_links(),
 save_engagement(uuid,timestamptz,uuid,jsonb,uuid[],jsonb,text),save_follow_up(uuid,timestamptz,uuid,jsonb,text),
 save_target(uuid,date,integer,text,uuid,timestamptz),copy_targets(date,uuid)
 to service_role;
grant execute on function search_learning(text,timestamptz,timestamptz,uuid,uuid,uuid,text,uuid,text,integer),
 coverage_counts(timestamptz,timestamptz,text) to service_role;
