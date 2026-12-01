import { modelService } from '../services/modelService.js';

export const modelController = {
  calculate(req, res) {
    res.json(modelService.calculate(req.body.inputs));
  },

  simulate(req, res) {
    res.json(modelService.simulate(req.body.inputs, req.body.factores));
  },
};
