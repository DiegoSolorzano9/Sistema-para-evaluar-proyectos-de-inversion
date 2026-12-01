import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/** Configuración centralizada de la aplicación (leída desde variables de entorno). */
export const config = Object.freeze({
  port: Number(process.env.PORT ?? 4000),
  databaseUrl: process.env.DATABASE_URL ?? '',
  corsOrigin: process.env.CORS_ORIGIN ?? '*',
  storageDir: process.env.STORAGE_DIR ?? path.join(rootDir, 'storage'),
  env: process.env.NODE_ENV ?? 'development',
  clientDir: process.env.CLIENT_DIR ?? path.join(rootDir, '../frontend/dist'),
});
