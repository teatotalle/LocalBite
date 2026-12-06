-- Allow only authorised restaurant members to advance their own order statuses.
create or replace function public.update_restaurant_order_status(
 p_order_id uuid,
 p_new_status text
) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
 v_order public.orders%rowtype;
 v_next public.order_status;
begin
 if auth.uid() is null then raise exception 'Please sign in.'; end if;
 if p_new_status not in ('accepted','preparing','ready_for_pickup','out_for_delivery','delivered','completed','rejected') then
   raise exception 'Invalid order status.';
 end if;
 select * into v_order from public.orders where id=p_order_id for update;
 if not found then raise exception 'Order not found.'; end if;
 if not public.is_restaurant_member(v_order.restaurant_id) and not public.is_platform_admin() then
   raise exception 'You are not authorised to update this order.';
 end if;
 v_next := p_new_status::public.order_status;
 if not (
   (v_order.status='pending_restaurant' and v_next in ('accepted','rejected')) or
   (v_order.status='accepted' and v_next='preparing') or
   (v_order.status='preparing' and v_next='ready_for_pickup') or
   (v_order.status='ready_for_pickup' and v_next in ('out_for_delivery','completed')) or
   (v_order.status='out_for_delivery' and v_next='delivered')
 ) then raise exception 'This order cannot move from % to %.',v_order.status,v_next; end if;
 update public.orders set status=v_next,updated_at=now() where id=p_order_id;
 insert into public.order_status_history(order_id,old_status,new_status,changed_by)
 values(p_order_id,v_order.status,v_next,auth.uid());
end;
$$;
revoke all on function public.update_restaurant_order_status(uuid,text) from public, anon;
grant execute on function public.update_restaurant_order_status(uuid,text) to authenticated;
