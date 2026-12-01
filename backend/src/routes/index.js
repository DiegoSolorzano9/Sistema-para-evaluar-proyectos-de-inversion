import { Router } from 'express';
import { modelController } from '../controllers/modelController.js';
import { projectController, templateController } from '../controllers/projectController.js';
import { referenceController } from '../controllers/referenceController.js';
import { validateBody } from '../middlewares/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  calculateBodySchema,
  createProjectSchema,
  equivalenceBodySchema,
  simulateBodySchema,
  updateProjectSchema,
} from '../validators/modelSchemas.js';

const modelRoutes = Router()
  .post('/calculate', validateBody(calculateBodySchema), modelController.calculate)
  .post('/simulate', validateBody(simulateBodySchema), modelController.simulate);

const projectRoutes = Router()
  .get('/', asyncHandler(projectController.list))
  .post('/', validateBody(createProjectSchema), asyncHandler(projectController.create))
  .get('/:id', asyncHandler(projectController.get))
  .put('/:id', validateBody(updateProjectSchema), asyncHandler(projectController.update))
  .post('/:id/duplicate', asyncHandler(projectController.duplicate))
  .delete('/:id', asyncHandler(projectController.remove));

const templateRoutes = Router().get('/', templateController.list).get('/:id', templateController.get);

const referenceRoutes = Router()
  .get('/formulas', referenceController.formulas)
  .post('/equivalence', validateBody(equivalenceBodySchema), referenceController.equivalence);

export const apiRouter = Router()
  .get('/health', (_req, res) => res.json({ status: 'ok', servicio: 'evalua-api' }))
  .use('/model', modelRoutes)
  .use('/projects', projectRoutes)
  .use('/templates', templateRoutes)
  .use('/reference', referenceRoutes);
