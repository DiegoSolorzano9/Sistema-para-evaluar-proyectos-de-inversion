import pg from 'pg';
import { config } from '../config/index.js';
import { createJsonRepository } from './jsonRepository.js';
import { createPostgresRepository } from './postgresRepository.js';

let pool = null;

const getPool = () => {
  if (!pool) {
    pool = new pg.Pool({ connectionString: config.databaseUrl, max: 5 });
    // Las bases gratuitas cierran conexiones inactivas: sin este manejador el proceso se caería.
    pool.on('error', (err) => console.error('Conexión a la base de datos cerrada:', err.message));
  }
  return pool;
};

/**
 * Elige dónde persistir: PostgreSQL si existe DATABASE_URL (despliegue),
 * o un archivo JSON en backend/storage (desarrollo local).
 */
export const createRepository = (collection) =>
  config.databaseUrl ? createPostgresRepository(collection, getPool()) : createJsonRepository(`${collection}.json`);
