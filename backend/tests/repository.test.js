import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newDb } from 'pg-mem';
import { createPostgresRepository } from '../src/repositories/postgresRepository.js';
import { createProjectService } from '../src/services/projectService.js';

/** Base PostgreSQL en memoria. */
const memoryDb = () => {
  // pg-mem no analiza todo el SQL (p. ej. IF NOT EXISTS sobre una tabla existente).
  const { Pool } = newDb({ noAstCoverageCheck: true }).adapters.createPg();
  return new Pool();
};

test('PostgreSQL · carga EduGest una sola vez y conserva los cambios', async () => {
  const db = memoryDb();
  const service = createProjectService(createPostgresRepository('projects', db));

  const [edugest] = await service.list();
  assert.equal(edugest.plantilla, 'edugest');
  assert.ok(Math.abs(edugest.indicadores.vpnPuro - 166231.7908738) < 1e-4);

  const project = await service.get(edugest.id);
  assert.deepEqual(Object.keys(project.inputs.sensibilidad.escenarios), ['pesimista', 'base', 'optimista']);
  project.inputs.proyecto.nombre = 'EduGest editado';
  await service.update(edugest.id, { inputs: project.inputs });
  const copy = await service.duplicate(edugest.id);

  // Un servicio nuevo simula el reinicio del servidor.
  const restarted = createProjectService(createPostgresRepository('projects', db));
  const names = (await restarted.list()).map((p) => p.nombre).sort();
  assert.deepEqual(names, ['EduGest editado', 'EduGest editado (copia)']);

  await restarted.remove(copy.id);
  await restarted.remove(edugest.id);
  const again = createProjectService(createPostgresRepository('projects', db));
  assert.deepEqual(await again.list(), [], 'al borrar todo no se vuelve a sembrar');
});
