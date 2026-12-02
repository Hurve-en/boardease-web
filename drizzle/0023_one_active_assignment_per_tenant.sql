-- Fails if a tenant already has more than one active assignment; resolve those rows first.
CREATE UNIQUE INDEX "tenant_room_assignment_one_active_per_tenant" ON "tenant_room_assignment" USING btree ("tenant_id") WHERE status = 'active';
