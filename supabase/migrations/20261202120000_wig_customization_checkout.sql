alter table public.customer_cart
  add column if not exists custom_options jsonb;

alter table public.customer_order_items
  add column if not exists custom_options jsonb;

alter table public.customer_cart
  drop constraint if exists customer_cart_user_id_product_name_key;

create unique index if not exists customer_cart_user_product_options_key
  on public.customer_cart (user_id, product_name, (coalesce(custom_options, '{}'::jsonb)));

create or replace function public.place_customer_order(
  p_customer_name text,
  p_customer_email text,
  p_phone text,
  p_shipping_address text,
  p_payment_method text,
  p_items jsonb,
  p_transfer_details jsonb default null,
  p_client_order_token text default null
)
returns table (order_id text, database_id bigint, subtotal numeric, delivery_fee numeric, total numeric)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_db_id bigint;
  v_public_id text;
  v_subtotal numeric := 0;
  v_delivery_fee numeric := 2500;
  v_item jsonb;
  v_product record;
  v_quantity integer;
  v_payment_status text := 'Not required';
  v_existing public.customer_orders%rowtype;
  v_sender_name text;
  v_sender_bank text;
  v_reference text;
  v_custom_options jsonb;
  v_cap_size text;
  v_density text;
  v_lace_type text;
  v_unit_price numeric;
  v_option_count integer;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;
  if coalesce(trim(p_customer_name),'') = ''
     or coalesce(trim(p_customer_email),'') = ''
     or coalesce(trim(p_shipping_address),'') = ''
     or coalesce(trim(p_phone),'') = '' then
    raise exception 'Complete all delivery details';
  end if;
  if p_payment_method not in ('Pay on delivery', 'Bank Transfer', 'Paystack') then
    raise exception 'Unsupported payment method';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) = 0 then
    raise exception 'Cart is empty';
  end if;
  if p_payment_method = 'Bank Transfer'
     and coalesce(trim(p_transfer_details->>'senderName'), '') = '' then
    raise exception 'Enter the sender account name for the bank transfer';
  end if;

  if coalesce(trim(p_client_order_token), '') <> '' then
    perform pg_advisory_xact_lock(hashtextextended(trim(p_client_order_token), 0));
    select * into v_existing
    from public.customer_orders
    where client_order_token = trim(p_client_order_token)
      and user_id = auth.uid();
    if found then
      return query
        select v_existing.public_id, v_existing.id,
               v_existing.total - v_delivery_fee,
               v_delivery_fee, v_existing.total;
      return;
    end if;
  end if;

  if p_payment_method = 'Bank Transfer' then
    v_payment_status := 'Awaiting confirmation';
  elsif p_payment_method = 'Paystack' then
    v_payment_status := 'Pending';
  end if;

  v_sender_name := nullif(trim(p_transfer_details->>'senderName'), '');
  v_sender_bank := nullif(trim(p_transfer_details->>'senderBank'), '');
  v_reference := nullif(trim(p_transfer_details->>'transactionReference'), '');

  v_public_id := 'PV-' || to_char(now(), 'YY') || '-' || lpad((floor(random() * 900000) + 100000)::text, 6, '0');

  insert into public.customer_orders (
    public_id, user_id, customer_name, customer_email, phone,
    shipping_address, payment_method, payment_status, total, status,
    client_order_token, bank_transfer_sender_name,
    bank_transfer_sender_bank, bank_transfer_reference
  )
  values (
    v_public_id, auth.uid(), trim(p_customer_name), lower(trim(p_customer_email)),
    trim(p_phone), trim(p_shipping_address), p_payment_method, v_payment_status,
    0, 'Pending', nullif(trim(p_client_order_token), ''),
    v_sender_name, v_sender_bank, v_reference
  )
  returning id into v_order_db_id;

  for v_item in
    select item
    from jsonb_array_elements(p_items) as cart_items(item)
    order by item->>'name'
  loop
    if coalesce(trim(v_item->>'name'), '') = '' then
      raise exception 'Cart contains an invalid product';
    end if;
    v_quantity := coalesce((v_item->>'quantity')::integer, 1);
    if v_quantity < 1 or v_quantity > 20 then
      raise exception 'Quantity must be between 1 and 20 for %', v_item->>'name';
    end if;

    select * into v_product
    from public.catalog_products
    where name = trim(v_item->>'name') and active = true
    for update;

    if not found then
      raise exception 'Product unavailable: %', trim(v_item->>'name');
    end if;
    if v_product.stock_quantity < v_quantity then
      raise exception 'Insufficient stock for %', v_product.name;
    end if;

    v_custom_options := v_item->'customOptions';
    v_unit_price := v_product.price;
    if v_custom_options is not null and jsonb_typeof(v_custom_options) <> 'null' then
      if jsonb_typeof(v_custom_options) <> 'object' then
        raise exception 'Invalid wig customization for %', v_product.name;
      end if;
      select count(*) into v_option_count from jsonb_object_keys(v_custom_options);
      if v_option_count <> 3 then
        raise exception 'Invalid wig customization for %', v_product.name;
      end if;
      if (coalesce(v_product.product_type, '') not ilike '%wig%'
          and coalesce(v_product.category, '') not ilike 'Ready-made human-hair wigs')
         or coalesce(v_product.product_type, '') ilike '%synthetic%'
         or coalesce(v_product.category, '') ilike '%synthetic%' then
        raise exception 'Wig customization is not available for %', v_product.name;
      end if;

      v_cap_size := v_custom_options->>'capSize';
      v_density := v_custom_options->>'density';
      v_lace_type := v_custom_options->>'laceType';
      if v_cap_size is null or v_density is null or v_lace_type is null
         or v_cap_size not in ('Small', 'Medium', 'Large')
         or v_density not in ('150%', '180%', '210%')
         or v_lace_type not in ('Ultra HD Swiss Lace', 'Medium Brown HD Lace') then
        raise exception 'Invalid wig customization for %', v_product.name;
      end if;
      if v_density = '210%' then
        v_unit_price := v_unit_price + 15000;
      end if;
    else
      v_custom_options := null;
    end if;

    insert into public.customer_order_items (
      order_id, product_name, product_type, price, quantity, image, custom_options
    )
    values (
      v_order_db_id, v_product.name, v_product.product_type,
      v_unit_price, v_quantity, v_product.image, v_custom_options
    );

    update public.catalog_products
    set stock_quantity = stock_quantity - v_quantity,
        updated_at = now()
    where id = v_product.id;

    v_subtotal := v_subtotal + (v_unit_price * v_quantity);
  end loop;

  update public.customer_orders
  set total = v_subtotal + v_delivery_fee
  where id = v_order_db_id;

  insert into public.admin_orders (
    public_id, customer_name, customer_email, amount, status, created_at
  )
  values (
    v_public_id, trim(p_customer_name), lower(trim(p_customer_email)),
    '₦' || to_char(v_subtotal + v_delivery_fee, 'FM999,999,999'),
    'Pending', now()
  )
  on conflict (public_id) where public_id is not null do update
  set customer_name = excluded.customer_name,
      customer_email = excluded.customer_email,
      amount = excluded.amount,
      status = excluded.status,
      created_at = excluded.created_at;

  return query
    select v_public_id, v_order_db_id, v_subtotal, v_delivery_fee,
           v_subtotal + v_delivery_fee;
end;
$$;
