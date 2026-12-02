-- Pin search_path to empty so these functions can't be redirected by objects created in
-- another schema. Both bodies (0006, 0011) already use schema-qualified names (public.*),
-- and built-ins such as jsonb_set and to_jsonb resolve through pg_catalog, which is always searched.
ALTER FUNCTION public.custom_access_token_hook(jsonb) SET search_path = '';--> statement-breakpoint
ALTER FUNCTION public.sync_room_status() SET search_path = '';
