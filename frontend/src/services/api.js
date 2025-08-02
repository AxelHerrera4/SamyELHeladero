import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para manejar errores
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('Error en API:', error);
    return Promise.reject(error);
  }
);

// Servicios de API
export const apiService = {
  // Productos
  productos: {
    getAll: () => api.get('/productos'),
    getById: (id) => api.get(`/productos/${id}`),
    create: (formData) => api.post('/productos', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
    update: (id, formData) => api.put(`/productos/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
    delete: (id) => api.delete(`/productos/${id}`),
    updateStock: (id, cantidad) => api.put(`/productos/${id}/stock`, { cantidad }),
  },

  // Ventas
  ventas: {
    getAll: (params) => api.get('/ventas', { params }),
    getById: (id) => api.get(`/ventas/${id}`),
    create: (venta) => api.post('/ventas', venta),
    delete: (id) => api.delete(`/ventas/${id}`),
  },

  // Inversiones
  inversiones: {
    getAll: (params) => api.get('/inversiones', { params }),
    create: (inversion) => api.post('/inversiones', inversion),
    update: (id, inversion) => api.put(`/inversiones/${id}`, inversion),
    delete: (id) => api.delete(`/inversiones/${id}`),
  },

  // Gastos
  gastos: {
    getAll: (params) => api.get('/gastos', { params }),
    create: (gasto) => api.post('/gastos', gasto),
    update: (id, gasto) => api.put(`/gastos/${id}`, gasto),
    delete: (id) => api.delete(`/gastos/${id}`),
    getPorCategorias: (params) => api.get('/gastos/categorias', { params }),
  },

  // Reportes
  reportes: {
    getGanancias: (params) => api.get('/reportes/ganancias', { params }),
    getVentasDiarias: (params) => api.get('/reportes/ventas-diarias', { params }),
    getProductosVendidos: (params) => api.get('/reportes/productos-vendidos', { params }),
    getDashboard: () => api.get('/reportes/dashboard'),
  },

  // Test de conexión
  test: () => api.get('/test'),
};

export default api;
