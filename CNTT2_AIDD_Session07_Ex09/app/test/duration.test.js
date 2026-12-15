import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {copyFileSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {after, before, test} from 'node:test';
import {pathToFileURL} from 'node:url';

let dir, db, server, legacyId;

before(async () => {
  // Mỗi lần chạy dùng một bản sao máy chủ và SQLite riêng.
  dir = mkdtempSync(join(tmpdir(), 'booking-test-'));
  writeFileSync(join(dir, 'package.json'), '{"type":"module"}');
  for (const file of ['db.js', 'duration.js', 'index.js']) {
    copyFileSync(new URL('../server/' + file, import.meta.url), join(dir, file));
  }
  ({db} = await import(pathToFileURL(join(dir, 'db.js'))));
  legacyId = seed(1, '2026-12-20', '08:00', '11:00');

  server = spawn(process.execPath, ['index.js'], {cwd: dir, stdio: ['ignore', 'pipe', 'inherit']});
  const [ready] = await Promise.race([
    once(server.stdout, 'data'),
    once(server, 'exit').then(() => { throw new Error('Không khởi động được API thử trên cổng 5191'); }),
  ]);
  assert.match(String(ready), /API: http:\/\/localhost:5191/);
});

after(async () => {
  if (server && server.exitCode === null && server.signalCode === null) {
    const stopped = once(server, 'exit');
    server.kill();
    await stopped;
  }
  db?.close();
  if (dir) rmSync(dir, {recursive: true, force: true});
});

function seed(roomId, date, start = '14:00', end = '15:00') {
  return db.prepare(`
    INSERT INTO bookings (room_id, owner, title, date, start_time, end_time)
    VALUES (?, 'Nam', 'Họp', ?, ?, ?)
  `).run(roomId, date, start, end).lastInsertRowid;
}

const rows = () => db.prepare('SELECT * FROM bookings ORDER BY id').all();

async function request(id, body, status, error) {
  const before = rows();
  const response = await fetch('http://localhost:5191/api/bookings' + (id ? '/' + id + '/reschedule' : ''), {
    method: id ? 'PATCH' : 'POST',
    headers: {'content-type': 'application/json'},
    body: JSON.stringify(body),
  });
  const result = await response.json();
  assert.equal(response.status, status, JSON.stringify(result));
  const after = rows();
  if (error) {
    assert.match(result.error, error);
    assert.deepEqual(after, before);
    return;
  }
  assert.equal(after.length, before.length + 1);
  const saved = after.at(-1);
  assert.equal(saved.start_time, body.startTime);
  assert.equal(saved.end_time, body.endTime);
  assert.equal(saved.cancelled_at, null);
  if (id) {
    const original = after.find(row => row.id === id);
    assert.ok(original.cancelled_at);
    for (const field of ['room_id', 'date', 'owner', 'title']) {
      assert.equal(saved[field], original[field]);
    }
    assert.equal(result.booking.id, saved.id);
  } else {
    assert.equal(saved.room_id, Number(body.roomId));
  }
}

for (const [roomId, name, limit, over, message] of [
  [1, 'Sen', '11:00', '11:01', /tối đa 2 giờ/],
  [2, 'Trúc', '11:00', '11:01', /tối đa 2 giờ/],
  [3, 'Mai', '13:00', '13:01', /tối đa 4 giờ/],
]) {
  for (const edit of [false, true]) {
    test(name + (edit ? ' đổi giờ' : ' đặt mới') + ' tại hai biên và lệch một phút', async () => {
      const cases = [['09:14', /ít nhất 15 phút/], ['09:15'], [limit], [over, message]];
      for (const [i, [endTime, error]] of cases.entries()) {
        const date = '2027-01-0' + (i + (edit ? 5 : 1));
        const id = edit ? seed(roomId, date) : null;
        const body = {startTime: '09:00', endTime};
        if (!edit) Object.assign(body, {roomId: String(roomId), date, owner: 'Nam', title: 'Họp'});
        await request(id, body, error ? 400 : edit ? 200 : 201, error);
      }
    });
  }
}

test('Sen giữ lịch gốc khi đổi quá 2 giờ, kể cả khi gửi kèm mã Mai', async () => {
  await request(1, {startTime: '08:00', endTime: '10:01'}, 400, /tối đa 2 giờ/);
  await request(1, {startTime: '08:00', endTime: '12:00'}, 400, /tối đa 2 giờ/);
  await request(1, {roomId: 3, startTime: '08:00', endTime: '12:00'}, 400, /tối đa 2 giờ/);
});

test('Lịch Sen 3 giờ đã có vẫn giữ chỗ và chỉ được đổi sang khung hợp lệ', async () => {
  const response = await fetch('http://localhost:5191/api/bookings?owner=Nam');
  const original = (await response.json()).find(b => b.id === legacyId);
  assert.equal(original.startTime, '08:00');
  assert.equal(original.endTime, '11:00');
  await request(null, {roomId: 1, date: original.date, owner: 'Hà', title: 'Họp',
    startTime: '09:00', endTime: '10:00'}, 409, /đã có người đặt/);
  await request(legacyId, {startTime: '13:00', endTime: '16:00'}, 400, /tối đa 2 giờ/);
  await request(legacyId, {startTime: '13:00', endTime: '15:00'}, 200);
});
