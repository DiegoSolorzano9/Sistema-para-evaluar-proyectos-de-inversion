import { randomUUID } from 'node:crypto';

/**
 * Repositorio sobre PostgreSQL con la misma interfaz que el repositorio JSON.
 * Los documentos se guardan como texto JSON para conservar el orden de las claves
 * (jsonb lo reordenaría y cambiaría, por ejemplo, el orden de los escenarios).
 *
 * @param {string} collection  Nombre lógico de la colección.
 * @param {{ query: Function }} db  Pool de `pg` (o compatible).
 */
export function createPostgresRepository(collection, db) {
  let schema = null;
  let queue = Promise.resolve();

  /** Crea las tablas la primera vez; si falla (red), se reintenta en la siguiente petición. */
  const ready = () => {
    schema ??= (async () => {
      await db.query('CREATE TABLE IF NOT EXISTS collections (name text PRIMARY KEY)');
      await db.query(
        'CREATE TABLE IF NOT EXISTS documents (collection text NOT NULL, id text NOT NULL, doc text NOT NULL, PRIMARY KEY (collection, id))',
      );
    })().catch((err) => {
      schema = null;
      throw err;
    });
    return schema;
  };

  /** Serializa las escrituras, igual que el repositorio JSON. */
  const mutate = (fn) => {
    const run = queue.then(async () => {
      await ready();
      return fn();
    });
    queue = run.catch(() => {});
    return run;
  };

  const all = async () => {
    const { rows } = await db.query('SELECT doc FROM documents WHERE collection = $1', [collection]);
    return rows.map((r) => JSON.parse(r.doc)).sort((a, b) => a.creadoEn.localeCompare(b.creadoEn));
  };

  const one = async (id) => {
    const { rows } = await db.query('SELECT doc FROM documents WHERE collection = $1 AND id = $2', [collection, id]);
    return rows.length ? JSON.parse(rows[0].doc) : null;
  };

  const exists = async () => {
    const { rows } = await db.query('SELECT name FROM collections WHERE name = $1', [collection]);
    return rows.length > 0;
  };

  /** Inserta los documentos y marca la colección como iniciada. */
  const insert = async (list) => {
    const now = new Date().toISOString();
    const docs = list.map((data) => ({ id: randomUUID(), ...data, creadoEn: now, actualizadoEn: now }));
    for (const doc of docs) {
      await db.query('INSERT INTO documents (collection, id, doc) VALUES ($1, $2, $3)', [collection, doc.id, JSON.stringify(doc)]);
    }
    if (!(await exists())) await db.query('INSERT INTO collections (name) VALUES ($1)', [collection]);
    return docs;
  };

  return {
    /** null si la colección aún no existe (permite sembrar datos iniciales). */
    async readAll() {
      await ready();
      return (await exists()) ? all() : null;
    },

    async findAll() {
      await ready();
      return all();
    },

    async findById(id) {
      await ready();
      return one(id);
    },

    create(data) {
      return mutate(async () => (await insert([data]))[0]);
    },

    createMany(list) {
      return mutate(() => insert(list));
    },

    update(id, data) {
      return mutate(async () => {
        const current = await one(id);
        if (!current) return null;
        const updated = { ...current, ...data, id, actualizadoEn: new Date().toISOString() };
        await db.query('UPDATE documents SET doc = $3 WHERE collection = $1 AND id = $2', [collection, id, JSON.stringify(updated)]);
        return updated;
      });
    },

    remove(id) {
      return mutate(async () => {
        const found = await one(id);
        if (found) await db.query('DELETE FROM documents WHERE collection = $1 AND id = $2', [collection, id]);
        return Boolean(found);
      });
    },
  };
}
