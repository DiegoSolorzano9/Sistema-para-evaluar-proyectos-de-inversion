import { existsSync } from 'node:fs';
import path from 'node:path';
import express from 'express';

/**
 * En producción el mismo servidor entrega la aplicación web ya compilada (frontend/dist).
 * Las rutas que no son de la API devuelven index.html para que funcione el enrutador de Vue.
 * Si no hay compilación (modo desarrollo) no hace nada.
 */
export function serveClient(app, dir) {
  const index = path.join(dir, 'index.html');
  if (!existsSync(index)) return;

  app.use('/assets', express.static(path.join(dir, 'assets'), { immutable: true, maxAge: '1y' }));
  app.use(express.static(dir, { index: false }));
  app.get(/^(?!\/(api|assets)(\/|$)).*/, (_req, res) => res.sendFile(index));
}
