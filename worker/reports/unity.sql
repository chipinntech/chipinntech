-- Unity Meters: send totals to the ChipInn Ops Console every hour.
--
-- 1. In the Ops Console on your phone, open Unity Meters and tap "Make a key".
-- 2. Open Unity Meters's project in Supabase, then SQL Editor. Paste this whole file.
-- 3. Replace PASTE_KEY_HERE with the key and press Run. Don't save the query with the key in it.
--
-- Only the totals below are sent. No names, phone numbers or messages.
-- Top-ups are customers' power money, not ChipInn's income, so the console
-- doesn't add them to what your products earned.
-- Safe to run again, for example with a new key.
-- To stop it: select cron.unschedule('chipinn-ops-report');

create extension if not exists pg_net;
create extension if not exists pg_cron;

do $$
declare
  new_key text := 'PASTE_KEY_HERE';
  old_id uuid := (select id from vault.secrets where name = 'chipinn_ops_key');
begin
  if new_key not like 'chipinn_unity_%' then
    raise exception 'Paste the Unity Meters key from the Ops Console first.';
  end if;
  if old_id is null then
    perform vault.create_secret(new_key, 'chipinn_ops_key');
  else
    perform vault.update_secret(old_id, new_key);
  end if;
end $$;

-- Kept out of the public schema, so the app's users can't call it.
create schema if not exists chipinn_ops;
revoke all on schema chipinn_ops from public;

create or replace function chipinn_ops.metrics() returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_array(
    jsonb_build_object('key', 'topups_today', 'label', 'Topped up today', 'unit', 'ghs', 'value',
      (select coalesce(sum(amount_ghs), 0) from public.prepaid_transactions where status = 'completed' and created_at >= current_date)),
    jsonb_build_object('key', 'kwh_today', 'label', 'Energy sold today', 'unit', 'kwh', 'value',
      (select coalesce(sum(kwh_credited), 0) from public.prepaid_transactions where status = 'completed' and created_at >= current_date)),
    jsonb_build_object('key', 'meters_online', 'label', 'Meters online', 'unit', 'count', 'value',
      (select count(*) from public.meters where last_heartbeat >= now() - interval '1 hour')),
    jsonb_build_object('key', 'meters_quiet', 'label', 'Meters gone quiet', 'unit', 'count', 'value',
      (select count(*) from public.meters where last_heartbeat < now() - interval '1 hour'))
  );
$$;

create or replace function chipinn_ops.send_report() returns void
language plpgsql set search_path = '' as $$
begin
  perform net.http_post(
    url := 'https://chipinntech.com/api/report',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'chipinn_ops_key')
    ),
    body := jsonb_build_object('metrics', chipinn_ops.metrics())
  );
end $$;

revoke all on all functions in schema chipinn_ops from public;

-- Every hour at 5 past, and once now. Database time is UTC, the same as Ghana.
select cron.schedule('chipinn-ops-report', '5 * * * *', 'select chipinn_ops.send_report()');
select chipinn_ops.send_report();

-- The totals that were just sent:
select chipinn_ops.metrics();
