-- A public subscribe call must not be able to re-opt-in an address that already
-- unsubscribed: anyone could type a stranger's address into the storefront form
-- and silently restore their marketing consent.
--
-- A returning subscriber is therefore a no-op until the address is cleared by an
-- administrator (or a double opt-in flow is added), which is the conservative
-- reading of the consent the customer actually gave.

create or replace function public.subscribe_to_newsletter(p_email text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(trim(p_email));
begin
  if v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then
    raise exception 'Enter a valid email address';
  end if;

  insert into public.newsletter_subscribers (email)
  values (v_email)
  on conflict (lower(email)) do update
    set subscribed_at = now(),
        source = 'storefront',
        updated_at = now()
    where public.newsletter_subscribers.unsubscribed_at is null;
end;
$$;

revoke all on function public.subscribe_to_newsletter(text) from public;
grant execute on function public.subscribe_to_newsletter(text) to anon, authenticated;
