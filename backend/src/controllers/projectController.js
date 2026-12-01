import { projectService, templateService } from '../services/projectService.js';

export const projectController = {
  async list(_req, res) {
    res.json(await projectService.list());
  },
  async get(req, res) {
    res.json(await projectService.get(req.params.id));
  },
  async create(req, res) {
    res.status(201).json(await projectService.create(req.body));
  },
  async update(req, res) {
    res.json(await projectService.update(req.params.id, req.body));
  },
  async duplicate(req, res) {
    res.status(201).json(await projectService.duplicate(req.params.id));
  },
  async remove(req, res) {
    await projectService.remove(req.params.id);
    res.status(204).end();
  },
};

export const templateController = {
  list: (_req, res) => res.json(templateService.list()),
  get: (req, res) => res.json(templateService.get(req.params.id)),
};
