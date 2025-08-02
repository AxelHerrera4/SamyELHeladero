import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  Package, 
  ShoppingCart, 
  DollarSign, 
  CreditCard, 
  BarChart3, 
  Menu, 
  X,
  IceCream2
} from 'lucide-react';

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const menuItems = [
    { path: '/', name: 'Dashboard', icon: Home },
    { path: '/productos', name: 'Productos', icon: Package },
    { path: '/ventas', name: 'Ventas', icon: ShoppingCart },
    { path: '/inversiones', name: 'Inversiones', icon: DollarSign },
    { path: '/gastos', name: 'Gastos', icon: CreditCard },
    { path: '/reportes', name: 'Reportes', icon: BarChart3 },
  ];

  const isActive = (path) => location.pathname === path;

  const openSidebar = () => setSidebarOpen(true);
  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="app-container">
      {/* Mobile Sidebar Overlay */}
      <div 
        className={`mobile-overlay ${sidebarOpen ? 'active' : ''}`}
        onClick={closeSidebar}
      />

      {/* Sidebar */}
      <div className={`sidebar ${sidebarOpen ? 'active' : ''}`}>
        {/* Sidebar Header */}
        <div className="sidebar-header">
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-white bg-opacity-20 rounded-xl">
                <IceCream2 className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Samy</h1>
                <p className="text-sm text-white opacity-75">El Heladero</p>
              </div>
            </div>
            {/* Botón X para cerrar en móvil */}
            <button 
              onClick={closeSidebar}
              className="lg:hidden p-2 rounded-lg hover:bg-white hover:bg-opacity-20 transition-all transform hover:scale-110 active:scale-95 z-50"
              aria-label="Cerrar menú"
              type="button"
            >
              <X className="h-5 w-5 text-white" />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
                onClick={closeSidebar}
              >
                <Icon className="nav-icon" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Main Content */}
      <div className="main-layout">
        {/* Top Bar for Mobile */}
        <div className="lg:hidden bg-white border-b border-gray-200 p-4 flex items-center justify-between shadow-sm">
          <button
            onClick={openSidebar}
            className="menu-button z-50"
            aria-label="Abrir menú"
            type="button"
          >
            <Menu className="h-6 w-6 text-gray-600" />
          </button>
          <div className="flex items-center space-x-2">
            <IceCream2 className="h-6 w-6 text-indigo-600" />
            <h1 className="text-lg font-bold gradient-text">Samy El Heladero</h1>
          </div>
          <div className="w-10"></div> {/* Spacer */}
        </div>

        {/* Page Content */}
        <div className="page-content fade-in">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Layout;
