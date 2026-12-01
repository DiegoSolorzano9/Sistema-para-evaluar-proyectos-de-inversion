import { formulas } from '../data/reference.js';
import { calcularEquivalencia } from '../domain/math/equivalence.js';

export const referenceController = {
  formulas: (_req, res) => res.json(formulas),
  equivalence: (req, res) => res.json(calcularEquivalencia(req.body)),
};
