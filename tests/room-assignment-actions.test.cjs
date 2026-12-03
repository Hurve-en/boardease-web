/* eslint-disable @typescript-eslint/no-require-imports -- Exercise the real actions and admin guard with isolated auth and writes. */
const assert = require('node:assert/strict');
const { test } = require('node:test');
const Module = require('node:module');

let user;
const writes = [];
const originalLoad = Module._load;
Module._load = function (id, parent, isMain) {
  if (id === 'server-only') return {};
  if (id === '@/lib/auth') return { getCurrentUser: async () => user };
  if (id === '@/lib/tenants') return { assignRoom: async input => { writes.push(input.roomId); return { ok: true }; } };
  if (id === '@/lib/rooms') return { endRoomAssignment: async roomId => writes.push(roomId) };
  if (id === 'next/cache') return { revalidatePath: () => {} };
  return originalLoad.call(this, id, parent, isMain);
};
let assignRoomAction, endRoomAssignment;
try {
  ({ assignRoomAction } = require('../app/(admin)/tenants/actions'));
  ({ endRoomAssignment } = require('../app/(admin)/rooms/actions'));
} finally {
  Module._load = originalLoad;
}

for (const role of [null, 'tenant', 'admin']) {
  test(`assignment writes for ${role ?? 'signed-out'} sessions`, async () => {
    user = role && { id: 'account', role };
    writes.length = 0;
    const form = new FormData();
    form.set('roomId', 'room');
    const assign = () => assignRoomAction({ roomId: 'room' });
    const end = () => endRoomAssignment(form);
    const redirectsTo = path => error => error.digest?.split(';')[2] === path;
    if (role === 'admin') {
      await assign();
      await assert.rejects(end, redirectsTo('/rooms/room'));
      assert.deepEqual(writes, ['room', 'room']);
    } else {
      await assert.rejects(assign, redirectsTo('/login'));
      await assert.rejects(end, redirectsTo('/login'));
      assert.deepEqual(writes, []);
    }
  });
}
