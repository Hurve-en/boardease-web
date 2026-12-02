-- Deleting a room used to cascade-delete its assignments and with them the tenancy history.
-- Rooms that have ever had an assignment can no longer be deleted (the app explains why).
ALTER TABLE "tenant_room_assignment" DROP CONSTRAINT IF EXISTS "tenant_room_assignment_room_id_fkey";--> statement-breakpoint
ALTER TABLE "tenant_room_assignment" DROP CONSTRAINT IF EXISTS "tenant_room_assignment_room_id_rooms_room_id_fk";--> statement-breakpoint
ALTER TABLE "tenant_room_assignment" ADD CONSTRAINT "tenant_room_assignment_room_id_rooms_room_id_fk" FOREIGN KEY ("room_id") REFERENCES "public"."rooms"("room_id") ON DELETE restrict ON UPDATE no action;
