import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import { mkdtempSync } from 'node:fs';

process.env.STORAGE_DIR = mkdtempSync(path.join(os.tmpdir(), 'evalua-'));
const { createApp } = await import('../src/app.js');

let server;
let base;

before(async () => {
  server = createApp().listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}/api`;
});

after(() => server.close());

const send = (method, url, body) =>
  fetch(base + url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });

test('GET /health', async () => {
  assert.equal((await fetch(`${base}/health`)).status, 200);
});

test('Plantillas disponibles', async () => {
  const list = await (await fetch(`${base}/templates`)).json();
  assert.ok(list.some((t) => t.id === 'edugest'));
  assert.deepEqual(list.map((t) => t.id), ['edugest', 'blank']);
  const t = await (await fetch(`${base}/templates/edugest`)).json();
  assert.equal(t.inputs.proyecto.nombre, 'EduGest');
});

test('Primer uso: se carga solo el caso EduGest', async () => {
  const list = await (await fetch(`${base}/projects`)).json();
  assert.equal(list.length, 1);
  assert.equal(list[0].plantilla, 'edugest');
  assert.equal(typeof list[0].indicadores.vpnPuro, 'number');
});

test('CRUD de proyectos', async () => {
  const created = await (await send('POST', '/projects', { plantilla: 'blank', nombre: 'Granja solar' })).json();
  assert.equal(created.inputs.proyecto.nombre, 'Granja solar');

  created.inputs.proyecto.horizonte = 10;
  const updated = await (await send('PUT', `/projects/${created.id}`, { inputs: created.inputs })).json();
  assert.equal(updated.inputs.proyecto.horizonte, 10);

  const copy = await (await send('POST', `/projects/${created.id}/duplicate`)).json();
  assert.match(copy.inputs.proyecto.nombre, /copia/);

  assert.equal((await send('DELETE', `/projects/${copy.id}`)).status, 204);
  assert.equal((await fetch(`${base}/projects/${copy.id}`)).status, 404);
});

test('POST /model/calculate valida los datos', async () => {
  const t = await (await fetch(`${base}/templates/edugest`)).json();
  const ok = await send('POST', '/model/calculate', { inputs: t.inputs });
  assert.equal(ok.status, 200);
  t.inputs.proyecto.horizonte = 0;
  assert.equal((await send('POST', '/model/calculate', { inputs: t.inputs })).status, 400);
});

test('POST /reference/equivalence', async () => {
  const body = await (await send('POST', '/reference/equivalence', { factor: 'FP', tasa: 0.05, periodos: 3, valor: 1000 })).json();
  assert.ok(Math.abs(body.resultado - 1157.625) < 1e-9);
});
