import { promises as fs } from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { config } from '../config/index.js';

/**
 * Repositorio genérico sobre un archivo JSON (colección de documentos con `id`).
 * Aislado detrás de esta interfaz para poder cambiarlo por una base de datos sin tocar servicios.
 */
export function createJsonRepository(fileName, dir = config.storageDir) {
  const filePath = path.join(dir, fileName);
  let queue = Promise.resolve();

  const readAll = async () => {
    try {
      return JSON.parse(await fs.readFile(filePath, 'utf8'));
    } catch (err) {
      if (err.code === 'ENOENT') return null;
      throw err;
    }
  };

  const writeAll = async (items) => {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    const tmp = `${filePath}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(items, null, 2), 'utf8');
    await fs.rename(tmp, filePath);
  };

  /** Serializa las escrituras para evitar condiciones de carrera. */
  const mutate = (fn) => {
    const run = queue.then(async () => {
      const { items, result } = await fn((await readAll()) ?? []);
      await writeAll(items);
      return result;
    });
    queue = run.catch(() => {});
    return run;
  };

  return {
    /** null si la colección aún no existe (permite sembrar datos iniciales). */
    readAll,

    async findAll() {
      return (await readAll()) ?? [];
    },

    async findById(id) {
      return ((await readAll()) ?? []).find((d) => d.id === id) ?? null;
    },

    create(data) {
      return mutate((items) => {
        const now = new Date().toISOString();
        const doc = { id: randomUUID(), ...data, creadoEn: now, actualizadoEn: now };
        return { items: [...items, doc], result: doc };
      });
    },

    createMany(list) {
      return mutate((items) => {
        const now = new Date().toISOString();
        const docs = list.map((data) => ({ id: randomUUID(), ...data, creadoEn: now, actualizadoEn: now }));
        return { items: [...items, ...docs], result: docs };
      });
    },

    update(id, data) {
      return mutate((items) => {
        const index = items.findIndex((d) => d.id === id);
        if (index === -1) return { items, result: null };
        const updated = { ...items[index], ...data, id, actualizadoEn: new Date().toISOString() };
        const next = [...items];
        next[index] = updated;
        return { items: next, result: updated };
      });
    },

    remove(id) {
      return mutate((items) => {
        const next = items.filter((d) => d.id !== id);
        return { items: next, result: next.length !== items.length };
      });
    },
  };
}
