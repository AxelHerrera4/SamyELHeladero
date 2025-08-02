import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/Card';
import Button from '../components/Button';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';
import { apiService } from '../services/api';
import { Plus, ShoppingCart, Eye, Trash2, Calendar, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';

const Ventas = () => {
  const [ventas, setVentas] = useState([]);
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [detalleModalOpen, setDetalleModalOpen] = useState(false);
  const [ventaSeleccionada, setVentaSeleccionada] = useState(null);
  const [carrito, setCarrito] = useState([]);
  const [fechaFiltro, setFechaFiltro] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    loadVentas();
    loadProductos();
  }, [fechaFiltro]);

  const loadVentas = async () => {
    try {
      const params = fechaFiltro ? { fecha_inicio: fechaFiltro, fecha_fin: fechaFiltro } : {};
      const response = await apiService.ventas.getAll(params);
      setVentas(response.data);
    } catch (error) {
      console.error('Error al cargar ventas:', error);
      toast.error('Error al cargar ventas');
    } finally {
      setLoading(false);
    }
  };

  const loadProductos = async () => {
    try {
      const response = await apiService.productos.getAll();
      setProductos(response.data.filter(p => p.stock > 0));
    } catch (error) {
      console.error('Error al cargar productos:', error);
      toast.error('Error al cargar productos');
    }
  };

  const agregarAlCarrito = (producto) => {
    const existeEnCarrito = carrito.find(item => item.producto_id === producto.id);
    
    if (existeEnCarrito) {
      if (existeEnCarrito.cantidad >= producto.stock) {
        toast.error('No hay suficiente stock disponible');
        return;
      }
      setCarrito(carrito.map(item =>
        item.producto_id === producto.id
          ? { ...item, cantidad: item.cantidad + 1 }
          : item
      ));
    } else {
      setCarrito([...carrito, {
        producto_id: producto.id,
        nombre: producto.nombre,
        precio_unitario: parseFloat(producto.precio),
        cantidad: 1,
        stock_disponible: producto.stock
      }]);
    }
  };

  const actualizarCantidadCarrito = (productoId, nuevaCantidad) => {
    if (nuevaCantidad <= 0) {
      setCarrito(carrito.filter(item => item.producto_id !== productoId));
    } else {
      setCarrito(carrito.map(item =>
        item.producto_id === productoId
          ? { ...item, cantidad: nuevaCantidad }
          : item
      ));
    }
  };

  const calcularTotalCarrito = () => {
    return carrito.reduce((total, item) => total + (item.precio_unitario * item.cantidad), 0);
  };

  const procesarVenta = async () => {
    if (carrito.length === 0) {
      toast.error('El carrito está vacío');
      return;
    }

    try {
      const ventaData = {
        fecha: new Date().toISOString().split('T')[0],
        productos: carrito
      };

      await apiService.ventas.create(ventaData);
      toast.success('Venta procesada correctamente');
      setCarrito([]);
      setModalOpen(false);
      loadVentas();
      loadProductos();
    } catch (error) {
      console.error('Error al procesar venta:', error);
      toast.error(error.response?.data?.error || 'Error al procesar la venta');
    }
  };

  const verDetalleVenta = async (ventaId) => {
    try {
      const response = await apiService.ventas.getById(ventaId);
      setVentaSeleccionada(response.data);
      setDetalleModalOpen(true);
    } catch (error) {
      console.error('Error al cargar detalle de venta:', error);
      toast.error('Error al cargar el detalle de la venta');
    }
  };

  const eliminarVenta = async (ventaId) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta venta? Se restaurará el stock de los productos.')) {
      try {
        await apiService.ventas.delete(ventaId);
        toast.success('Venta eliminada correctamente');
        loadVentas();
        loadProductos();
      } catch (error) {
        console.error('Error al eliminar venta:', error);
        toast.error('Error al eliminar la venta');
      }
    }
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
          <h1 className="text-3xl font-bold text-gray-900">Ventas</h1>
          <p className="text-gray-600 mt-1">Gestiona las ventas de tu heladería</p>
        </div>
        <Button onClick={() => setModalOpen(true)} className="mt-4 sm:mt-0">
          <Plus className="h-4 w-4 mr-2" />
          Nueva Venta
        </Button>
      </div>

      {/* Filtros */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-center space-x-4">
            <Calendar className="h-5 w-5 text-gray-400" />
            <label className="text-sm font-medium text-gray-700">Fecha:</label>
            <input
              type="date"
              value={fechaFiltro}
              onChange={(e) => setFechaFiltro(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </CardContent>
      </Card>

      {/* Lista de ventas */}
      <div className="space-y-4">
        {ventas.length > 0 ? (
          ventas.map((venta) => (
            <Card key={venta.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-green-100 rounded-full">
                      <ShoppingCart className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        Venta #{venta.id}
                      </h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span>Fecha: {new Date(venta.fecha).toLocaleDateString('es-ES')}</span>
                        <span>Items: {venta.total_cantidad || 0}</span>
                        <span>Productos: {venta.total_items || 0}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <div className="text-2xl font-bold text-green-600">
                        ${parseFloat(venta.total).toFixed(2)}
                      </div>
                      <div className="text-sm text-gray-500">
                        {new Date(venta.created_at).toLocaleTimeString('es-ES')}
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => verDetalleVenta(venta.id)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => eliminarVenta(venta.id)}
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
              <ShoppingCart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No hay ventas</h3>
              <p className="text-gray-600 mb-4">
                No se encontraron ventas para la fecha seleccionada
              </p>
              <Button onClick={() => setModalOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Registrar Primera Venta
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Modal de nueva venta */}
      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setCarrito([]);
        }}
        title="Nueva Venta"
        maxWidth="max-w-4xl"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Lista de productos */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Productos Disponibles</h4>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {productos.map((producto) => (
                <div
                  key={producto.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 cursor-pointer"
                  onClick={() => agregarAlCarrito(producto)}
                >
                  <div className="flex-1">
                    <h5 className="font-medium">{producto.nombre}</h5>
                    <p className="text-sm text-gray-600">{producto.tipo}</p>
                    <p className="text-sm text-gray-500">Stock: {producto.stock}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-semibold text-green-600">
                      ${producto.precio}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Carrito */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Carrito de Compras</h4>
            <div className="space-y-2 max-h-64 overflow-y-auto mb-4">
              {carrito.length > 0 ? (
                carrito.map((item) => (
                  <div key={item.producto_id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <h5 className="font-medium">{item.nombre}</h5>
                      <p className="text-sm text-gray-600">${item.precio_unitario}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => actualizarCantidadCarrito(item.producto_id, item.cantidad - 1)}
                      >
                        -
                      </Button>
                      <span className="w-8 text-center">{item.cantidad}</span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => actualizarCantidadCarrito(item.producto_id, item.cantidad + 1)}
                        disabled={item.cantidad >= item.stock_disponible}
                      >
                        +
                      </Button>
                      <span className="text-sm font-semibold w-16 text-right">
                        ${(item.precio_unitario * item.cantidad).toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <ShoppingCart className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                  <p>El carrito está vacío</p>
                </div>
              )}
            </div>

            {carrito.length > 0 && (
              <div className="border-t pt-4">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xl font-semibold">Total:</span>
                  <span className="text-2xl font-bold text-green-600">
                    ${calcularTotalCarrito().toFixed(2)}
                  </span>
                </div>
                <Button onClick={procesarVenta} className="w-full" size="lg">
                  <DollarSign className="h-5 w-5 mr-2" />
                  Procesar Venta
                </Button>
              </div>
            )}
          </div>
        </div>
      </Modal>

      {/* Modal de detalle de venta */}
      <Modal
        isOpen={detalleModalOpen}
        onClose={() => {
          setDetalleModalOpen(false);
          setVentaSeleccionada(null);
        }}
        title={`Detalle de Venta #${ventaSeleccionada?.id}`}
        maxWidth="max-w-2xl"
      >
        {ventaSeleccionada && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <span className="text-sm text-gray-600">Fecha:</span>
                <p className="font-semibold">
                  {new Date(ventaSeleccionada.fecha).toLocaleDateString('es-ES')}
                </p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Hora:</span>
                <p className="font-semibold">
                  {new Date(ventaSeleccionada.created_at).toLocaleTimeString('es-ES')}
                </p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Total:</span>
                <p className="text-xl font-bold text-green-600">
                  ${parseFloat(ventaSeleccionada.total).toFixed(2)}
                </p>
              </div>
            </div>

            <div>
              <h5 className="font-semibold mb-3">Productos Vendidos:</h5>
              <div className="space-y-2">
                {ventaSeleccionada.detalles?.map((detalle) => (
                  <div key={detalle.id} className="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <h6 className="font-medium">{detalle.producto_nombre}</h6>
                      <p className="text-sm text-gray-600">
                        ${detalle.precio_unitario} x {detalle.cantidad}
                      </p>
                    </div>
                    <span className="font-semibold">
                      ${parseFloat(detalle.subtotal).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Ventas;
