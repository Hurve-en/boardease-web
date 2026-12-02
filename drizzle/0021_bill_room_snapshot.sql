ALTER TABLE "bills" ADD COLUMN IF NOT EXISTS "room_number" text;--> statement-breakpoint
-- Backfill old bills with the room the tenant held during the billing month
-- (the latest stay that overlaps it). Without one, use the tenant's current room,
-- which is what the app showed for these bills before. Bills with neither stay null
-- and the app keeps falling back to the current room for them.
UPDATE "bills" AS b
SET "room_number" = (
	SELECT r."room_number"
	FROM "tenant_room_assignment" AS a
	JOIN "rooms" AS r ON r."room_id" = a."room_id"
	WHERE a."tenant_id" = b."tenant_id"
		AND (
			(a."start_date" < (b."billing_month" + interval '1 month')::date
				AND (a."status" = 'active' OR a."end_date" > b."billing_month"))
			OR a."status" = 'active'
		)
	ORDER BY
		(a."start_date" < (b."billing_month" + interval '1 month')::date
			AND (a."status" = 'active' OR a."end_date" > b."billing_month")) DESC,
		a."start_date" DESC
	LIMIT 1
)
WHERE b."room_number" IS NULL;
