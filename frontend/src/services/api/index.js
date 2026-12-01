import { http } from './http.js';

export const modelApi = {
  calculate: (inputs, opts) => http.post('/model/calculate', { inputs }, opts),
  simulate: (inputs, factores, opts) => http.post('/model/simulate', { inputs, factores }, opts),
};

export const projectApi = {
  list: () => http.get('/projects'),
  get: (id) => http.get(`/projects/${id}`),
  create: (payload) => http.post('/projects', payload),
  update: (id, inputs, opts) => http.put(`/projects/${id}`, { inputs }, opts),
  duplicate: (id) => http.post(`/projects/${id}/duplicate`),
  remove: (id) => http.delete(`/projects/${id}`),
};

export const templateApi = {
  list: () => http.get('/templates'),
  get: (id) => http.get(`/templates/${id}`),
};

export const referenceApi = {
  formulas: () => http.get('/reference/formulas'),
  equivalence: (payload) => http.post('/reference/equivalence', payload),
};
