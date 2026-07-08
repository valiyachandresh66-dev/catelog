import api from './api'

export const authService = {
  register: (data) => api.post('/user/register', data),
  login: (data) => api.post('/user/login', data),
  getProfile: () => api.get('/user/me'),
}

export const productService = {
  getProducts: (params) => api.get('/products', { params }),
  getProductById: (id) => api.get(`/products/${id}`),
}

export const presetService = {
  getPresets: () => api.get('/presets'),
}

export const categoryService = {
  getCategories: () => api.get('/category'),
}

export const catalogService = {
  generateCatalog: (data) => api.post('/catalog', data),
  getCatalogs: (params) => api.get('/catalog', { params }),
  getCatalogById: (id) => api.get(`/catalog/${id}`),
  updateCatalog: (id, data) => api.put(`/catalog/${id}`, data),
  deleteCatalog: (id) => api.delete(`/catalog/${id}`),
  downloadCatalog: (id) => api.get(`/catalog/download/${id}`, { responseType: 'blob' }),
}
