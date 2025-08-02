import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardTitle } from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';
import { apiService } from '../services/api';
import { 
  DollarSign, 
  ShoppingCart, 
  Package, 
  TrendingUp, 
  AlertTriangle,
  IceCream2,
  Users,
  Calendar,
  Star
} from 'lucide-react';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const response = await apiService.reportes.getDashboard();
      setDashboard(response.data);
    } catch (error) {
      console.error('Error al cargar dashboard:', error);
      toast.error('Error al cargar el dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-500">No se pudieron cargar los datos del dashboard</div>
      </div>
    );
  }

  const StatCard = ({ title, value, subtitle, icon: Icon, gradient, textColor = "text-white" }) => (
    <div className="stat-card">
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} rounded-2xl`}></div>
      <div className="relative z-10 p-6">
        <div className="flex items-center justify-between">
          <div className={textColor}>
            <div className="flex items-center mb-2">
              <Icon className="h-5 w-5 mr-2" />
              <span className="text-sm font-medium opacity-90">{title}</span>
            </div>
            <div className="text-2xl font-bold mb-1">{value}</div>
            {subtitle && (
              <div className="text-sm opacity-75">{subtitle}</div>
            )}
          </div>
          <Icon className="stat-icon" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 fade-in">
      {/* Header de bienvenida */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center mb-4">
          <div className="p-4 btn-primary rounded-3xl shadow-lg bounce">
            <IceCream2 className="h-12 w-12 text-white" />
          </div>
        </div>
        <h1 className="text-4xl font-bold gradient-text mb-2">
          ¡Bienvenido a Samy El Heladero!
        </h1>
        <p className="text-gray-600 text-lg">
          Tu sistema de gestión completo para la heladería
        </p>
        <div className="text-sm text-gray-500 mt-2">
          {new Date().toLocaleDateString('es-ES', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </div>
      </div>

      {/* Estadísticas principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Ventas de Hoy"
          value={dashboard.hoy.ventas.total_formatted}
          subtitle={`${dashboard.hoy.ventas.cantidad} transacciones`}
          icon={DollarSign}
          gradient="from-green-500 to-emerald-600"
        />
        
        <StatCard
          title="Productos Activos"
          value={dashboard.inventario.total_productos}
          subtitle={`${dashboard.inventario.total_stock} unidades en stock`}
          icon={Package}
          gradient="from-blue-500 to-cyan-600"
        />
        
        <StatCard
          title="Ganancia del Mes"
          value={dashboard.mes_actual.ganancia_formatted}
          subtitle="Ganancia neta"
          icon={TrendingUp}
          gradient={dashboard.mes_actual.ganancia_neta >= 0 ? "from-purple-500 to-pink-600" : "from-red-500 to-rose-600"}
        />
        
        <StatCard
          title="Stock Bajo"
          value={dashboard.inventario.productos_stock_bajo}
          subtitle="Productos con poco stock"
          icon={AlertTriangle}
          gradient="from-orange-500 to-red-500"
        />
      </div>

      {/* Resumen del mes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-6 text-white">
            <div className="flex items-center mb-4">
              <Calendar className="h-6 w-6 mr-2" />
              <h3 className="text-xl font-bold">Resumen del Mes</h3>
            </div>
            <p className="opacity-90">{dashboard.mes_actual.periodo}</p>
          </div>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                <span className="text-gray-600 font-medium">💰 Ventas Totales</span>
                <span className="text-xl font-bold text-green-600">
                  ${dashboard.mes_actual.ventas.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                <span className="text-gray-600 font-medium">📊 Inversiones</span>
                <span className="text-xl font-bold text-blue-600">
                  ${dashboard.mes_actual.inversiones.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                <span className="text-gray-600 font-medium">💳 Gastos</span>
                <span className="text-xl font-bold text-red-600">
                  ${dashboard.mes_actual.gastos.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center pt-3 border-t-2 border-gray-200">
                <span className="text-lg font-bold text-gray-800">🎯 Ganancia Neta</span>
                <span className={`text-2xl font-bold ${
                  dashboard.mes_actual.ganancia_neta >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {dashboard.mes_actual.ganancia_formatted}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-6 text-white">
            <div className="flex items-center mb-4">
              <Star className="h-6 w-6 mr-2" />
              <h3 className="text-xl font-bold">Estado del Negocio</h3>
            </div>
            <p className="opacity-90">Análisis rápido de tu heladería</p>
          </div>
          <CardContent className="p-6">
            <div className="space-y-6">
              {/* Indicador de salud del negocio */}
              <div className="text-center">
                <div className={`inline-flex items-center px-6 py-3 rounded-full text-sm font-bold ${
                  dashboard.mes_actual.ganancia_neta >= 0 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {dashboard.mes_actual.ganancia_neta >= 0 ? '✅ Negocio Saludable' : '⚠️ Revisar Costos'}
                </div>
              </div>

              {/* Consejos */}
              <div className="space-y-3">
                <h4 className="font-semibold text-gray-800">💡 Consejos:</h4>
                <ul className="space-y-2 text-sm text-gray-600">
                  {dashboard.inventario.productos_stock_bajo > 0 && (
                    <li className="flex items-start">
                      <span className="text-orange-500 mr-2">•</span>
                      Hay {dashboard.inventario.productos_stock_bajo} productos con stock bajo
                    </li>
                  )}
                  {dashboard.hoy.ventas.cantidad === 0 && (
                    <li className="flex items-start">
                      <span className="text-blue-500 mr-2">•</span>
                      Aún no hay ventas hoy, ¡es hora de promocionar!
                    </li>
                  )}
                  {dashboard.mes_actual.ganancia_neta >= 0 && (
                    <li className="flex items-start">
                      <span className="text-green-500 mr-2">•</span>
                      ¡Excelente! Tu negocio está generando ganancias
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Accesos rápidos */}
      <Card>
        <div className="bg-gradient-to-r from-purple-500 to-pink-600 p-6 text-white">
          <div className="flex items-center mb-2">
            <Users className="h-6 w-6 mr-2" />
            <h3 className="text-xl font-bold">Accesos Rápidos</h3>
          </div>
          <p className="opacity-90">Las acciones más comunes de tu día a día</p>
        </div>
        <CardContent className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <a href="/productos" className="group">
              <div className="p-4 text-center rounded-xl bg-gradient-to-br from-blue-50 to-cyan-50 hover:from-blue-100 hover:to-cyan-100 transition-all hover-lift">
                <Package className="h-8 w-8 mx-auto mb-2 text-blue-600 group-hover:scale-110 transition-transform" />
                <div className="text-sm font-semibold text-gray-800">Agregar Producto</div>
              </div>
            </a>
            <a href="/ventas" className="group">
              <div className="p-4 text-center rounded-xl bg-gradient-to-br from-green-50 to-emerald-50 hover:from-green-100 hover:to-emerald-100 transition-all hover-lift">
                <ShoppingCart className="h-8 w-8 mx-auto mb-2 text-green-600 group-hover:scale-110 transition-transform" />
                <div className="text-sm font-semibold text-gray-800">Nueva Venta</div>
              </div>
            </a>
            <a href="/inversiones" className="group">
              <div className="p-4 text-center rounded-xl bg-gradient-to-br from-yellow-50 to-orange-50 hover:from-yellow-100 hover:to-orange-100 transition-all hover-lift">
                <DollarSign className="h-8 w-8 mx-auto mb-2 text-yellow-600 group-hover:scale-110 transition-transform" />
                <div className="text-sm font-semibold text-gray-800">Registrar Inversión</div>
              </div>
            </a>
            <a href="/reportes" className="group">
              <div className="p-4 text-center rounded-xl bg-gradient-to-br from-purple-50 to-pink-50 hover:from-purple-100 hover:to-pink-100 transition-all hover-lift">
                <TrendingUp className="h-8 w-8 mx-auto mb-2 text-purple-600 group-hover:scale-110 transition-transform" />
                <div className="text-sm font-semibold text-gray-800">Ver Reportes</div>
              </div>
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
