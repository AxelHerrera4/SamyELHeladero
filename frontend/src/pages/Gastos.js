import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import Select from '../components/Select';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';
import { apiService } from '../services/api';
import { Plus, CreditCard, Edit, Trash2, Calendar, PieChart } from 'lucide-react';
import toast from 'react-hot-toast';

const Gastos = () => {
  const [gastos, setGastos] = useState([]);
  const [gastosPorCategoria, setGastosPorCategoria] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGasto, setEditingGasto] = useState(null);
  const [fechaInicio, setFechaInicio] = useState(new Date().toISOString().split('T')[0]);
  const [fechaFin, setFechaFin] = useState(new Date().toISOString().split('T')[0]);
  const [formData, setFormData] = useState({
    fecha: new Date().toISOString().split('T')[0],
    concepto: '',
    monto: '',
    categoria: ''
  });

  const categorias = [
    { value: 'Materia Prima', label: 'Materia Prima' },
    { value: 'Servicios', label: 'Servicios (Luz, Agua, Gas)' },
    { value: 'Personal', label: 'Personal' },
    { value: 'Mantenimiento', label: 'Mantenimiento' },
    { value: 'Marketing', label: 'Marketing' },
    { value: 'Transporte', label: 'Transporte' },
    { value: 'Equipos', label: 'Equipos' },
    { value: 'Alquiler', label: 'Alquiler' },
    { value: 'Otros', label: 'Otros' }
  ];

  useEffect(() => {
    loadGastos();
    loadGastosPorCategoria();
  }, [fechaInicio, fechaFin]);

  const loadGastos = async () => {
    try {
      const params = {
        fecha_inicio: fechaInicio,
        fecha_fin: fechaFin
      };
      const response = await apiService.gastos.getAll(params);
      setGastos(response.data);
    } catch (error) {
      console.error('Error al cargar gastos:', error);
      toast.error('Error al cargar gastos');
    } finally {
      setLoading(false);
    }
  };

  const loadGastosPorCategoria = async () => {
    try {
      const params = {
        fecha_inicio: fechaInicio,
        fecha_fin: fechaFin
      };
      const response = await apiService.gastos.getPorCategorias(params);
      setGastosPorCategoria(response.data);
    } catch (error) {
      console.error('Error al cargar gastos por categoría:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.fecha || !formData.concepto || !formData.monto || !formData.categoria) {
      toast.error('Por favor completa todos los campos');
      return;
    }

    try {
      if (editingGasto) {
        await apiService.gastos.update(editingGasto.id, formData);
        toast.success('Gasto actualizado correctamente');
      } else {
        await apiService.gastos.create(formData);
        toast.success('Gasto registrado correctamente');
      }

      closeModal();
      loadGastos();
      loadGastosPorCategoria();
    } catch (error) {
      console.error('Error al guardar gasto:', error);
      toast.error('Error al guardar el gasto');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este gasto?')) {
      try {
        await apiService.gastos.delete(id);
        toast.success('Gasto eliminado correctamente');
        loadGastos();
        loadGastosPorCategoria();
      } catch (error) {
        console.error('Error al eliminar gasto:', error);
        toast.error('Error al eliminar el gasto');
      }
    }
  };

  const openModal = (gasto = null) => {
    if (gasto) {
      setEditingGasto(gasto);
      setFormData({
        fecha: gasto.fecha,
        concepto: gasto.concepto,
        monto: gasto.monto,
        categoria: gasto.categoria || ''
      });
    } else {
      setEditingGasto(null);
      setFormData({
        fecha: new Date().toISOString().split('T')[0],
        concepto: '',
        monto: '',
        categoria: ''
      });
    }
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingGasto(null);
    setFormData({
      fecha: new Date().toISOString().split('T')[0],
      concepto: '',
      monto: '',
      categoria: ''
    });
  };

  const calcularTotalGastos = () => {
    return gastos.reduce((total, gasto) => total + parseFloat(gasto.monto), 0);
  };

  const getCategoriaColor = (index) => {
    const colors = [
      'bg-red-100 text-red-800',
      'bg-blue-100 text-blue-800',
      'bg-green-100 text-green-800',
      'bg-yellow-100 text-yellow-800',
      'bg-purple-100 text-purple-800',
      'bg-pink-100 text-pink-800',
      'bg-indigo-100 text-indigo-800',
      'bg-gray-100 text-gray-800',
      'bg-orange-100 text-orange-800'
    ];
    return colors[index % colors.length];
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gastos</h1>
          <p className="text-gray-600 mt-1">Controla tus gastos operativos</p>
        </div>
        <Button onClick={() => openModal()} className="mt-4 sm:mt-0">
          <Plus className="h-4 w-4 mr-2" />
          Nuevo Gasto
        </Button>
      </div>

      {/* Filtros y resúmenes */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Filtros de Fecha</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fecha Inicio
                </label>
                <input
                  type="date"
                  value={fechaInicio}
                  onChange={(e) => setFechaInicio(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fecha Fin
                </label>
                <input
                  type="date"
                  value={fechaFin}
                  onChange={(e) => setFechaFin(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Gastado</p>
                <p className="text-3xl font-bold text-red-600">
                  ${calcularTotalGastos().toFixed(2)}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  {gastos.length} gasto{gastos.length !== 1 ? 's' : ''}
                </p>
              </div>
              <div className="p-3 bg-red-100 rounded-full">
                <CreditCard className="h-8 w-8 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Categorías</p>
                <p className="text-3xl font-bold text-purple-600">
                  {gastosPorCategoria.length}
                </p>
                <p className="text-sm text-gray-500 mt-1">Diferentes tipos</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <PieChart className="h-8 w-8 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Gastos por categoría */}
      {gastosPorCategoria.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Gastos por Categoría</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {gastosPorCategoria.map((categoria, index) => (
                <div key={categoria.categoria} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoriaColor(index)}`}>
                      {categoria.categoria || 'Sin categoría'}
                    </span>
                    <span className="text-sm text-gray-500">
                      {categoria.cantidad} item{categoria.cantidad !== '1' ? 's' : ''}
                    </span>
                  </div>
                  <div className="text-lg font-bold text-gray-900">
                    ${parseFloat(categoria.total).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Lista de gastos */}
      <div className="space-y-4">
        {gastos.length > 0 ? (
          gastos.map((gasto) => (
            <Card key={gasto.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-red-100 rounded-full">
                      <CreditCard className="h-6 w-6 text-red-600" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {gasto.concepto}
                        </h3>
                        {gasto.categoria && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                            {gasto.categoria}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Calendar className="h-4 w-4" />
                        <span>{new Date(gasto.fecha).toLocaleDateString('es-ES')}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <div className="text-2xl font-bold text-red-600">
                        ${parseFloat(gasto.monto).toFixed(2)}
                      </div>
                      <div className="text-sm text-gray-500">
                        {new Date(gasto.created_at).toLocaleTimeString('es-ES')}
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openModal(gasto)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleDelete(gasto.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <CreditCard className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No hay gastos registrados</h3>
              <p className="text-gray-600 mb-4">
                Registra tus gastos para llevar un mejor control de tus finanzas
              </p>
              <Button onClick={() => openModal()}>
                <Plus className="h-4 w-4 mr-2" />
                Registrar Primer Gasto
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Modal de formulario */}
      <Modal
        isOpen={modalOpen}
        onClose={closeModal}
        title={editingGasto ? 'Editar Gasto' : 'Nuevo Gasto'}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Fecha"
            type="date"
            value={formData.fecha}
            onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
            required
          />

          <Input
            label="Concepto"
            value={formData.concepto}
            onChange={(e) => setFormData({ ...formData, concepto: e.target.value })}
            required
            placeholder="Ej: Compra de ingredientes"
          />

          <Input
            label="Monto"
            type="number"
            step="0.01"
            value={formData.monto}
            onChange={(e) => setFormData({ ...formData, monto: e.target.value })}
            required
            placeholder="0.00"
          />

          <Select
            label="Categoría"
            value={formData.categoria}
            onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
            options={categorias}
            required
          />

          <div className="flex space-x-3 pt-4">
            <Button type="submit" className="flex-1">
              {editingGasto ? 'Actualizar' : 'Registrar'} Gasto
            </Button>
            <Button type="button" variant="secondary" onClick={closeModal}>
              Cancelar
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Gastos;
