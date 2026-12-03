begin;
insert into disciplines(id,name)
select md5('discipline'||i)::uuid,n from unnest(array['Operations','Maintenance','Engineering','Safety','Radiation protection','Chemistry','Quality','Training','Work management','Support']) with ordinality d(n,i)
on conflict(id) do nothing;
insert into managers(id,name,discipline_id)
select md5('manager'||i)::uuid,n,md5('discipline'||((i+1)/2))::uuid
from unnest(array['Amelia Hart','Leo Whitmore','Priya Desai','Ellis Reed','Hannah Patel','Rory Fletcher','Imani Clarke','Ben Ainsworth','Aisha Shah','Finn Doyle','Meera Nair','Owen Grant','Nadia Collins','Theo Morgan','Amara James','Callum Fraser','Zara Bell','Noah Sinclair','Leila Ahmed','Sam Hughes']) with ordinality m(n,i)
on conflict(id) do nothing;
insert into reference_items(id,kind,name,sort_order)
select md5(kind||i)::uuid,kind,n,i from (values
 ('group',array['Operations','Maintenance','Engineering','Safety','Radiation protection','Chemistry','Work management','Training']),
 ('area',array['Operations centre','Mechanical workshop','Project office','Logistics hub','Training suite','Laboratory','Planning office','Contractor hub']),
 ('process',array['Shift handover','Work preparation','Document control','Learning review','Task briefing','Sample handling','Work scheduling','Competence development']),
 ('theme',array['Procedure usability','Communication','Work planning','Equipment','Human performance','Leadership','Resources','Interfaces'])
) lists(kind,names) cross join lateral unnest(names) with ordinality r(n,i)
on conflict(id) do nothing;
with baseline as (
 select date_trunc('month',now() at time zone 'Europe/London') as month
), examples as (
 select i, (i-23) as days, case when i<=18 then 'completed' when i<=20 then 'in_progress' when i=21 then 'cancelled' else 'planned' end as status,
 case when i%3=0 and i<=20 or i=20 then 'unplanned' else 'planned' end as origin,
 now() + ((case when i>=22 then i-20 when i=21 then 5 else i-23 end)||' days')::interval as timing from generate_series(1,30) i
 union all
 select 100+m*100+i, -99,'completed',case when i%3=0 then 'unplanned' else 'planned' end,
 (month-m*interval '1 month'+(i%24)*interval '1 day'+interval '10 hours') at time zone 'Europe/London'
 from baseline cross join generate_series(1,6) m cross join generate_series(1,case when m<3 then 48 else 24 end) i
 union all
 select 900+i,99,case when i=6 then 'cancelled' else 'planned' end,'planned',
 (month+interval '1 month'+i*interval '2 days'+interval '9 hours') at time zone 'Europe/London'
 from baseline cross join generate_series(1,12) i
 union all
 select 1000+i,0,'completed',case when i%3=0 then 'unplanned' else 'planned' end,
 (month at time zone 'Europe/London') +
 (now()-(month at time zone 'Europe/London'))*(i::double precision/16)
 from baseline cross join generate_series(1,12) i
 where now()>(month at time zone 'Europe/London')+interval '1 minute'
), themed as (
 select *,case when i between 201 and 216 then 1 when i between 217 and 248 then 2+i%6 else 1+i%8 end as g,
 case when i=23 then 3 else 1+i%20 end as manager,
 case when i=23 then timing-interval '1 day'+interval '20 minutes' else timing end as at_time
 from examples
)
insert into engagements(id,title,lead_manager_id,status,engagement_origin,host_notified,actual_time_approximate,planned_start,planned_end,
 actual_start,actual_end,group_id,area_id,process_id,purposes,preparation,expectations,description,outcomes,workforce_feedback,reflection,
 recommendations,no_action_reason,cancel_reason,completed_at,created_at)
select md5('engagement'||i)::uuid,
 (array['Shift handover conversation','Work pack readiness','Procedure access discussion','Learning from good practice','Pre-job briefing dialogue','Laboratory workflow discussion','Planning team check-in','Coaching for new starters'])[g],
 md5('manager'||manager)::uuid,status,origin,case when origin='planned' then i%4<>0 end,origin='unplanned' and i%2=0,
 case when origin='planned' then at_time end,case when origin='planned' then at_time+interval '45 minutes' end,
 case when status='completed' or origin='unplanned' then at_time end,
 case when status='completed' and origin='planned' then least(now(),at_time+interval '35 minutes') end,
 case when i<>18 then md5('group'||g)::uuid end,md5('area'||g)::uuid,md5('process'||g)::uuid,
 array['Listening',case when i%2=0 then 'Recognition' else 'Process learning' end],
 case when origin='planned' then 'Read the previous team learning and check whether the proposed time suits the host.' end,
 case when origin='planned' then 'Use the current local guidance and respect authorised work boundaries.' end,
 case when status='completed' then (array[
 'The team walked through how incoming colleagues confirm open points at handover.',
 'The team demonstrated how they check the information needed before work starts.',
 'Colleagues described difficulty finding the current supporting document during preparation.',
 'The team shared an example of an independent check that resolved uncertainty.',
 'The briefing lead allowed the team time to ask about assumptions and interfaces.',
 'Colleagues described how they flag competing priorities during a busy period.',
 'The planning team explained how a late change reaches the people preparing the work.',
 'New starters described which examples helped them apply the agreed expectations.'])[g] end,
 case when status='completed' then 'Agreed to share the discussion with the process owner and return feedback to the team.' end,
 case when status='completed' then 'The group asked for an example they can refer to when the usual contact is away.' end,
 case when status='completed' then 'I had assumed this was clear from the written process. Hearing how the team uses it changed my understanding.' end,
 case when status='completed' and i%2=0 then 'Discuss the example with the process owner at the next learning review.' end,
 case when status='completed' and i%2=1 then 'The group agreed the existing review already covers this learning.' end,
 case when status='cancelled' then 'Host requested rescheduling around operational priorities.' end,
 case when status='completed' then least(now(),at_time+interval '2 days') end,
 case when status='completed' then least(now(),at_time+interval '1 day') else now() end
from themed on conflict(id) do nothing;

insert into engagement_participants select md5('engagement'||i)::uuid,md5('manager'||(1+(i+5)%20))::uuid
from unnest(array[2,5,11,22,23]) i on conflict do nothing;
insert into observations(id,engagement_id,type,theme_id,facts,interpretation,urgency,escalation_note)
select md5('observation'||i)::uuid,md5('engagement'||(1+(i-1)%18))::uuid,
 (array['good practice','organisational barrier','workforce suggestion','neutral learning'])[1+(i-1)%4],
 md5('theme'||(1+(i-1)%8))::uuid,
 (array['The team used a read-back to confirm understanding.','Two colleagues reported searching several locations for the same supporting information.',
 'The team suggested adding an example to the briefing pack.','The host explained how changes are discussed at the weekly review.'])[1+(i-1)%4],
 case when i%4=2 then 'Document access may be contributing. Confirm with the process owner.' end,
 case when i=19 then 'immediate' when i%5=0 then 'prompt' else 'routine' end,
 case when i=19 then 'The duty lead handled the concern through the local reporting process.' end
from generate_series(1,24) i on conflict(id) do nothing;
insert into follow_ups(id,engagement_id,observation_id,owner_id,route,description,due_date,status,external_system,external_reference,outcome,verification,feedback,closed_at)
select md5('action'||i)::uuid,md5('engagement'||i)::uuid,md5('observation'||i)::uuid,md5('manager'||i)::uuid,
 case when i%4=2 then 'condition report' else 'local improvement' end,
 (array['Share the read-back example with the briefing leads.','Ask the information owner to review access to supporting material.',
 'Discuss an example for the briefing pack with the process owner.','Return feedback at the next team review.'])[1+(i-1)%4],
 (now() at time zone 'Europe/London')::date + (i-5),
 (array['open','referred','in_progress','closed'])[1+(i-1)%4],
 case when i%4=2 then 'Demo condition reporting' end,case when i%4=2 then 'DEMO-CR-'||i end,
 case when i%4=0 then 'Example added to the team review.' end,case when i%4=0 then 'Checked the updated review materials.' end,
 case when i%4=0 then 'Discussed at the group briefing.' end,case when i%4=0 then now() end
from generate_series(1,12) i on conflict(id) do nothing;
insert into group_engagement_targets(id,group_id,month_start,healthy_count,rationale,updated_by_manager_id)
select md5('target'||m||'-'||g)::uuid,md5('group'||g)::uuid,
 (date_trunc('month',now() at time zone 'Europe/London')+m*interval '1 month')::date,
 case when m=0 and g=7 then 0 else (array[12,10,8,6,6,4,8,4])[g]+case when m=-1 and g=1 then 2 else 0 end end,
 'Fictional monthly planning reference agreed for the demo work programme.',md5('manager1')::uuid
from generate_series(-6,1) m cross join generate_series(1,8) g where not (m=0 and g=8)
on conflict do nothing;
-- Three distinct engagements let Insights surface a repeated plant-design theme.
insert into reference_items(id,kind,name,sort_order)
values (md5('theme-plant-design')::uuid,'theme','Plant design and procedural workarounds',9)
on conflict (kind,name) do nothing;

with examples(number,title,group_number,area_number,manager_number,description,facts,interpretation,recommendation) as (
 values
 (1,'Workaround at a local status display',1,1,1,
  'Operators described a workaround they had used when the status display could not be read from the position specified in the procedure.',
  'The written verification step was not followed as written. The team reported recording what they could see from a different location because the enclosure obscured the display.',
  'The sightline may make the documented verification step impracticable. Confirm the design constraint with the equipment owner.',
  'Ask engineering and operations to review display visibility and agree approved interim controls.'),
 (2,'Workaround for access to an inspection point',2,2,3,
  'Maintainers reported using a workaround when fixed equipment restricted access to the inspection point named in the procedure.',
  'The team reported leaving the prescribed inspection step incomplete and recording a substitute observation. The access restriction was raised during the engagement.',
  'The physical layout may prevent routine completion of the specified inspection. Confirm accessibility with the procedure and equipment owners.',
  'Review maintainability and the inspection method with the equipment owner, using the formal change process.'),
 (3,'Workaround for a pre-task confirmation',3,8,5,
  'A contractor team described a workaround when a layout change separated the work location from the confirmation point named in its work instructions.',
  'The team reported continuing on the basis of a verbal confirmation instead of recording the prescribed on-location check. The displaced confirmation point was raised with the supervisor.',
  'The layout change may have left the documented confirmation point unsuitable. The process owner should verify whether this explains the deviation.',
  'Review the confirmation point and work instructions with the supervisor and qualified plant design staff.')
), cases as (
 select *,md5('plant-design-workaround-engagement-'||number)::uuid as engagement_id,
  now()-make_interval(secs=>number*60) as occurred_at
 from examples
), inserted as (
 insert into engagements(id,title,lead_manager_id,status,engagement_origin,actual_start,
  group_id,area_id,process_id,purposes,description,outcomes,reflection,recommendations,completed_at)
 select engagement_id,title,md5('manager'||manager_number)::uuid,'completed','unplanned',occurred_at,
  md5('group'||group_number)::uuid,md5('area'||area_number)::uuid,md5('process'||group_number)::uuid,
  array['Listening','Process learning'],description,
  'The supervisor was informed and asked to use the approved reporting and review process.',
  interpretation,recommendation,now()
 from cases on conflict(id) do nothing returning id
)
insert into observations(id,engagement_id,type,theme_id,context,facts,interpretation,response,urgency)
select md5('plant-design-workaround-observation-'||c.number)::uuid,c.engagement_id,'organisational barrier',r.id,
 'Fictional plant design and procedure example',c.facts,c.interpretation,
 'Discussed with the supervisor and requested review by the authorised owners.','prompt'
from cases c join reference_items r on r.kind='theme' and r.name='Plant design and procedural workarounds'
where exists (select 1 from inserted i where i.id=c.engagement_id)
on conflict(id) do nothing;
commit;
