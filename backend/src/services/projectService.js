import { findTemplate, templates } from '../data/templates/index.js';
import { createRepository } from '../repositories/index.js';
import { HttpError } from '../utils/httpError.js';
import { indicadoresClave, resolverInputs } from './modelService.js';

const SEMILLA = ['edugest'];

/** Casos de uso de proyectos: crear desde plantilla, editar, duplicar y eliminar. */
export function createProjectService(repository = createRepository('projects')) {
  let seeded = null;

  /** La primera vez que se usa la app se carga el caso EduGest. */
  const ensureSeed = () => {
    seeded ??= (async () => {
      if ((await repository.readAll()) === null) {
        await repository.createMany(SEMILLA.map((id) => ({ plantilla: id, inputs: structuredClone(findTemplate(id).inputs) })));
      }
    })().catch((err) => {
      seeded = null; // permite reintentar si la base de datos no respondió
      throw err;
    });
    return seeded;
  };

  const summary = (p) => ({
    id: p.id,
    plantilla: p.plantilla,
    nombre: p.inputs.proyecto.nombre,
    descripcion: p.inputs.proyecto.descripcion,
    sector: p.inputs.proyecto.sector,
    horizonte: p.inputs.proyecto.horizonte,
    simbolo: p.inputs.proyecto.simbolo,
    creadoEn: p.creadoEn,
    actualizadoEn: p.actualizadoEn,
    indicadores: indicadoresClave(resolverInputs(p.inputs)),
  });

  const getOrFail = async (id) => {
    await ensureSeed();
    const project = await repository.findById(id);
    if (!project) throw HttpError.notFound('Proyecto no encontrado');
    return project;
  };

  return {
    async list() {
      await ensureSeed();
      const items = await repository.findAll();
      return items.map(summary).sort((a, b) => b.actualizadoEn.localeCompare(a.actualizadoEn));
    },

    async get(id) {
      const p = await getOrFail(id);
      return { ...p, inputs: resolverInputs(p.inputs) };
    },

    async create({ plantilla = 'blank', inputs, nombre }) {
      await ensureSeed();
      const template = findTemplate(plantilla);
      if (!inputs && !template) throw HttpError.badRequest(`Plantilla desconocida: ${plantilla}`);
      const data = resolverInputs(inputs ?? structuredClone(template.inputs));
      if (nombre) data.proyecto.nombre = nombre;
      return repository.create({ plantilla, inputs: data });
    },

    async update(id, { inputs }) {
      await getOrFail(id);
      return repository.update(id, { inputs: resolverInputs(inputs) });
    },

    async duplicate(id) {
      const p = await getOrFail(id);
      const inputs = structuredClone(p.inputs);
      inputs.proyecto.nombre = `${inputs.proyecto.nombre} (copia)`.slice(0, 80);
      return repository.create({ plantilla: p.plantilla, inputs });
    },

    async remove(id) {
      await getOrFail(id);
      await repository.remove(id);
    },
  };
}

export const projectService = createProjectService();

export const templateService = {
  list: () => templates.map(({ inputs, ...meta }) => ({ ...meta, horizonte: inputs.proyecto.horizonte })),
  get(id) {
    const t = findTemplate(id);
    if (!t) throw HttpError.notFound('Plantilla no encontrada');
    return structuredClone(t);
  },
};
