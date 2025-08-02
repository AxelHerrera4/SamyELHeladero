import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';
import { apiService } from '../services/api';
import { Plus, DollarSign, Edit, Trash2, Calendar, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';

const Inversiones = () => {
  const [inversiones, setInversiones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingInversion, setEditingInversion] = useState(null);
  const [fechaInicio, setFechaInicio] = useState(new Date().toISOString().split('T')[0]);
  const [fechaFin, setFechaFin] = useState(new Date().toISOString().split('T')[0]);
  const [formData, setFormData] = useState({
    fecha: new Date().toISOString().split('T')[0],
    monto: '',
    descripcion: ''
  });

  useEffect(() => {
    loadInversiones();
  }, [fechaInicio, fechaFin]);

  const loadInversiones = async () => {
    try {
      const params = {
        fecha_inicio: fechaInicio,
        fecha_fin: fechaFin
      };
      const response = await apiService.inversiones.getAll(params);
      setInversiones(response.data);
    } catch (error) {
      console.error('Error al cargar inversiones:', error);
      toast.error('Error al cargar inversiones');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.fecha || !formData.monto) {
      toast.error('Por favor completa los campos obligatorios');
      return;
    }

    try {
      if (editingInversion) {
        await apiService.inversiones.update(editingInversion.id, formData);
        toast.success('Inversión actualizada correctamente');
      } else {
        await apiService.inversiones.create(formData);
        toast.success('Inversión registrada correctamente');
      }

      closeModal();
      loadInversiones();
    } catch (error) {
      console.error('Error al guardar inversión:', error);
      toast.error('Error al guardar la inversión');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta inversión?')) {
      try {
        await apiService.inversiones.delete(id);
        toast.success('Inversión eliminada correctamente');
        loadInversiones();
      } catch (error) {
        console.error('Error al eliminar inversión:', error);
        toast.error('Error al eliminar la inversión');
      }
    }
  };

  const openModal = (inversion = null) => {
    if (inversion) {
      setEditingInversion(inversion);
      setFormData({
        fecha: inversion.fecha,
        monto: inversion.monto,
        descripcion: inversion.descripcion || ''
      });
    } else {
      setEditingInversion(null);
      setFormData({
        fecha: new Date().toISOString().split('T')[0],
        monto: '',
        descripcion: ''
      });
    }
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingInversion(null);
    setFormData({
      fecha: new Date().toISOString().split('T')[0],
      monto: '',
      descripcion: ''
    });
  };

  const calcularTotalInversiones = () => {
    return inversiones.reduce((total, inversion) => total + parseFloat(inversion.monto), 0);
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
          <h1 className="text-3xl font-bold text-gray-900">Inversiones</h1>
          <p className="text-gray-600 mt-1">Registra tus inversiones diarias</p>
        </div>
        <Button onClick={() => openModal()} className="mt-4 sm:mt-0">
          <Plus className="h-4 w-4 mr-2" />
          Nueva Inversión
        </Button>
      </div>

      {/* Filtros y resumen */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
                <p className="text-sm font-medium text-gray-600">Total Invertido</p>
                <p className="text-3xl font-bold text-blue-600">
                  ${calcularTotalInversiones().toFixed(2)}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  {inversiones.length} registro{inversiones.length !== 1 ? 's' : ''}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <TrendingUp className="h-8 w-8 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Lista de inversiones */}
      <div className="space-y-4">
        {inversiones.length > 0 ? (
          inversiones.map((inversion) => (
            <Card key={inversion.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-blue-100 rounded-full">
                      <DollarSign className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-4 w-4 text-gray-500" />
                        <span className="text-lg font-semibold text-gray-900">
                          {new Date(inversion.fecha).toLocaleDateString('es-ES')}
                        </span>
                      </div>
                      {inversion.descripcion && (
                        <p className="text-gray-600 mt-1">{inversion.descripcion}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <div className="text-2xl font-bold text-blue-600">
                        ${parseFloat(inversion.monto).toFixed(2)}
                      </div>
                      <div className="text-sm text-gray-500">
                        {new Date(inversion.created_at).toLocaleTimeString('es-ES')}
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openModal(inversion)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleDelete(inversion.id)}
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
              <DollarSign className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No hay inversiones registradas</h3>
              <p className="text-gray-600 mb-4">
                Registra tus inversiones diarias para llevar un mejor control de tus finanzas
              </p>
              <Button onClick={() => openModal()}>
                <Plus className="h-4 w-4 mr-2" />
                Registrar Primera Inversión
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Modal de formulario */}
      <Modal
        isOpen={modalOpen}
        onClose={closeModal}
        title={editingInversion ? 'Editar Inversión' : 'Nueva Inversión'}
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
            label="Monto"
            type="number"
            step="0.01"
            value={formData.monto}
            onChange={(e) => setFormData({ ...formData, monto: e.target.value })}
            required
            placeholder="0.00"
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descripción
            </label>
            <textarea
              value={formData.descripcion}
              onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              rows="3"
              placeholder="Describe en qué invertiste (materias primas, equipos, etc.)"
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <Button type="submit" className="flex-1">
              {editingInversion ? 'Actualizar' : 'Registrar'} Inversión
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

export default Inversiones;
