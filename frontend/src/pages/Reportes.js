import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/Card';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import { apiService } from '../services/api';
import { BarChart3, TrendingUp, DollarSign, Calendar, Download, Eye } from 'lucide-react';
import toast from 'react-hot-toast';

const Reportes = () => {
  const [loading, setLoading] = useState(false);
  const [reporteGanancias, setReporteGanancias] = useState(null);
  const [ventasDiarias, setVentasDiarias] = useState([]);
  const [productosVendidos, setProductosVendidos] = useState([]);
  const [fechaInicio, setFechaInicio] = useState(new Date().toISOString().split('T')[0]);
  const [fechaFin, setFechaFin] = useState(new Date().toISOString().split('T')[0]);

  const generarReporte = async () => {
    if (!fechaInicio || !fechaFin) {
      toast.error('Por favor selecciona las fechas');
      return;
    }

    setLoading(true);
    try {
      const params = { fecha_inicio: fechaInicio, fecha_fin: fechaFin };
      
      // Cargar todos los reportes en paralelo
      const [gananciaResp, ventasResp, productosResp] = await Promise.all([
        apiService.reportes.getGanancias(params),
        apiService.reportes.getVentasDiarias(params),
        apiService.reportes.getProductosVendidos(params)
      ]);

      setReporteGanancias(gananciaResp.data);
      setVentasDiarias(ventasResp.data);
      setProductosVendidos(productosResp.data);
      
      toast.success('Reporte generado correctamente');
    } catch (error) {
      console.error('Error al generar reporte:', error);
      toast.error('Error al generar el reporte');
    } finally {
      setLoading(false);
    }
  };

  const exportarReporte = () => {
    if (!reporteGanancias) {
      toast.error('Primero genera un reporte');
      return;
    }

    // Crear contenido del reporte
    let contenido = `REPORTE FINANCIERO - SAMY EL HELADERO\n`;
    contenido += `Período: ${fechaInicio} al ${fechaFin}\n`;
    contenido += `Generado: ${new Date().toLocaleString('es-ES')}\n\n`;
    
    contenido += `RESUMEN FINANCIERO\n`;
    contenido += `==================\n`;
    contenido += `Ventas Totales: ${reporteGanancias.ventas.formatted}\n`;
    contenido += `Inversiones: ${reporteGanancias.inversiones.formatted}\n`;
    contenido += `Gastos: ${reporteGanancias.gastos.formatted}\n`;
    contenido += `Ganancia Bruta: ${reporteGanancias.ganancias.bruta_formatted}\n`;
    contenido += `Ganancia Neta: ${reporteGanancias.ganancias.neta_formatted}\n`;
    contenido += `Margen de Ganancia: ${reporteGanancias.ganancias.margen_formatted}\n\n`;

    if (ventasDiarias.length > 0) {
      contenido += `VENTAS DIARIAS\n`;
      contenido += `==============\n`;
      ventasDiarias.forEach(venta => {
        contenido += `${venta.fecha}: ${venta.total_formatted} (${venta.num_ventas} transacciones)\n`;
      });
      contenido += `\n`;
    }

    if (productosVendidos.length > 0) {
      contenido += `PRODUCTOS MÁS VENDIDOS\n`;
      contenido += `======================\n`;
      productosVendidos.forEach((producto, index) => {
        contenido += `${index + 1}. ${producto.nombre} - ${producto.total_vendido} unidades - ${producto.ingresos_formatted}\n`;
      });
    }

    // Descargar archivo
    const elemento = document.createElement('a');
    const archivo = new Blob([contenido], { type: 'text/plain;charset=utf-8' });
    elemento.href = URL.createObjectURL(archivo);
    elemento.download = `reporte_${fechaInicio}_${fechaFin}.txt`;
    document.body.appendChild(elemento);
    elemento.click();
    document.body.removeChild(elemento);
    
    toast.success('Reporte exportado correctamente');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reportes</h1>
          <p className="text-gray-600 mt-1">Analiza el rendimiento de tu heladería</p>
        </div>
      </div>

      {/* Controles de reporte */}
      <Card>
        <CardHeader>
          <CardTitle>Generar Reporte Financiero</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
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
            <div className="flex space-x-2">
              <Button onClick={generarReporte} disabled={loading} className="flex-1">
                {loading ? (
                  <LoadingSpinner size="sm" className="mr-2" />
                ) : (
                  <BarChart3 className="h-4 w-4 mr-2" />
                )}
                Generar Reporte
              </Button>
              {reporteGanancias && (
                <Button variant="outline" onClick={exportarReporte}>
                  <Download className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reporte de ganancias */}
      {reporteGanancias && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Ventas Totales</p>
                  <p className="text-3xl font-bold text-green-600">
                    {reporteGanancias.ventas.formatted}
                  </p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <DollarSign className="h-8 w-8 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Ganancia Bruta</p>
                  <p className="text-3xl font-bold text-blue-600">
                    {reporteGanancias.ganancias.bruta_formatted}
                  </p>
                  <p className="text-sm text-gray-500">Ventas - Inversiones</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <TrendingUp className="h-8 w-8 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Ganancia Neta</p>
                  <p className={`text-3xl font-bold ${
                    reporteGanancias.ganancias.neta >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {reporteGanancias.ganancias.neta_formatted}
                  </p>
                  <p className="text-sm text-gray-500">
                    Margen: {reporteGanancias.ganancias.margen_formatted}
                  </p>
                </div>
                <div className={`p-3 rounded-full ${
                  reporteGanancias.ganancias.neta >= 0 ? 'bg-green-100' : 'bg-red-100'
                }`}>
                  <BarChart3 className={`h-8 w-8 ${
                    reporteGanancias.ganancias.neta >= 0 ? 'text-green-600' : 'text-red-600'
                  }`} />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Detalle del reporte */}
      {reporteGanancias && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Resumen financiero */}
          <Card>
            <CardHeader>
              <CardTitle>Detalle Financiero</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-gray-600">Ventas Totales</span>
                  <span className="font-semibold text-green-600">
                    {reporteGanancias.ventas.formatted}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-gray-600">Inversiones</span>
                  <span className="font-semibold text-blue-600">
                    -{reporteGanancias.inversiones.formatted}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-gray-600">Gastos Operativos</span>
                  <span className="font-semibold text-red-600">
                    -{reporteGanancias.gastos.formatted}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 pt-4 border-t-2 border-gray-200">
                  <span className="text-lg font-semibold text-gray-800">Ganancia Final</span>
                  <span className={`text-xl font-bold ${
                    reporteGanancias.ganancias.neta >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {reporteGanancias.ganancias.neta_formatted}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Información del período */}
          <Card>
            <CardHeader>
              <CardTitle>Información del Período</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <Calendar className="h-5 w-5 text-blue-600" />
                    <span className="font-semibold text-blue-800">Período Analizado</span>
                  </div>
                  <p className="text-blue-700">
                    Del {new Date(fechaInicio).toLocaleDateString('es-ES')} al {new Date(fechaFin).toLocaleDateString('es-ES')}
                  </p>
                </div>

                {ventasDiarias.length > 0 && (
                  <div className="p-4 bg-green-50 rounded-lg">
                    <h5 className="font-semibold text-green-800 mb-2">Estadísticas de Ventas</h5>
                    <div className="space-y-1 text-sm text-green-700">
                      <p>Días con ventas: {ventasDiarias.length}</p>
                      <p>Promedio diario: ${(reporteGanancias.ventas.total / ventasDiarias.length).toFixed(2)}</p>
                      <p>Mejor día: ${Math.max(...ventasDiarias.map(v => v.total_ventas)).toFixed(2)}</p>
                    </div>
                  </div>
                )}

                <div className="p-4 bg-gray-50 rounded-lg">
                  <h5 className="font-semibold text-gray-800 mb-2">Interpretación</h5>
                  <p className="text-sm text-gray-600">
                    {reporteGanancias.ganancias.neta >= 0 
                      ? '✅ Tu heladería está generando ganancias positivas. ¡Sigue así!'
                      : '⚠️ Revisa tus costos y considera estrategias para aumentar las ventas.'
                    }
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Productos más vendidos */}
      {productosVendidos.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Productos Más Vendidos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {productosVendidos.map((producto, index) => (
                <div key={producto.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0 w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                      <span className="text-sm font-semibold text-indigo-600">#{index + 1}</span>
                    </div>
                    <div>
                      <h5 className="font-medium text-gray-900">{producto.nombre}</h5>
                      <p className="text-sm text-gray-600">{producto.tipo}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">
                      {producto.total_vendido} unidades
                    </p>
                    <p className="text-sm text-green-600">
                      {producto.ingresos_formatted}
                    </p>
                    <p className="text-xs text-gray-500">
                      {producto.num_ventas} transacciones
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Ventas diarias */}
      {ventasDiarias.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Ventas por Día</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {ventasDiarias.map((venta) => (
                <div key={venta.fecha} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Calendar className="h-5 w-5 text-gray-400" />
                    <span className="font-medium">
                      {new Date(venta.fecha).toLocaleDateString('es-ES')}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-green-600">{venta.total_formatted}</p>
                    <p className="text-sm text-gray-600">
                      {venta.num_ventas} ventas | Promedio: {venta.promedio_formatted}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Estado inicial */}
      {!reporteGanancias && !loading && (
        <Card>
          <CardContent className="py-12 text-center">
            <BarChart3 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Genera tu primer reporte</h3>
            <p className="text-gray-600 mb-4">
              Selecciona un rango de fechas y genera un reporte completo para analizar el rendimiento de tu heladería
            </p>
            <Button onClick={generarReporte} disabled={loading}>
              <Eye className="h-4 w-4 mr-2" />
              Ver Análisis
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Reportes;
