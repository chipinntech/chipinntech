-- Base16: send totals to the ChipInn Ops Console every hour.
--
-- 1. In the Ops Console on your phone, open Base16 and tap "Make a key".
-- 2. Open Base16's project in Supabase, then SQL Editor. Paste this whole file.
-- 3. Replace PASTE_KEY_HERE with the key and press Run. Don't save the query with the key in it.
--
-- Only the totals below are sent. No names, phone numbers or messages.
-- Safe to run again, for example with a new key.
-- To stop it: select cron.unschedule('chipinn-ops-report');

create extension if not exists pg_net;
create extension if not exists pg_cron;

do $$
declare
  new_key text := 'PASTE_KEY_HERE';
  old_id uuid := (select id from vault.secrets where name = 'chipinn_ops_key');
begin
  if new_key not like 'chipinn_base16_%' then
    raise exception 'Paste the Base16 key from the Ops Console first.';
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
    jsonb_build_object('key', 'revenue_today', 'label', 'Earned today', 'unit', 'ghs', 'value',
      ((select coalesce(sum(amount), 0) from public.school_billing_invoices where status = 'Paid' and paid_at >= current_date)
       + (select coalesce(sum(amount_paid), 0) from public.sms_purchases where status = 'Completed' and created_at >= current_date))),
    jsonb_build_object('key', 'schools', 'label', 'Active schools', 'unit', 'count', 'value',
      (select count(*) from public.schools where status = 'active')),
    jsonb_build_object('key', 'subscriptions', 'label', 'Paid subscriptions', 'unit', 'count', 'value',
      (select count(*) from public.school_subscriptions where status = 'active' and current_period_end >= current_date)),
    jsonb_build_object('key', 'open_tickets', 'label', 'Open support tickets', 'unit', 'count', 'value',
      (select count(*) from public.support_tickets where status in ('Open', 'In Progress'))),
    jsonb_build_object('key', 'students', 'label', 'Students', 'unit', 'count', 'value',
      (select count(*) from public.students where status = 'Active'))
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
