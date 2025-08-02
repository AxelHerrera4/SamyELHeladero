const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// GET - Reporte de ganancias por período
router.get('/ganancias', async (req, res) => {
  try {
    const { fecha_inicio, fecha_fin } = req.query;
    
    if (!fecha_inicio || !fecha_fin) {
      return res.status(400).json({ error: 'Se requieren fecha_inicio y fecha_fin' });
    }

    // Obtener ventas totales
    const ventasResult = await pool.query(`
      SELECT COALESCE(SUM(total), 0) as total_ventas
      FROM ventas 
      WHERE fecha BETWEEN $1 AND $2
    `, [fecha_inicio, fecha_fin]);

    // Obtener inversiones totales
    const inversionesResult = await pool.query(`
      SELECT COALESCE(SUM(monto), 0) as total_inversiones
      FROM inversiones_diarias 
      WHERE fecha BETWEEN $1 AND $2
    `, [fecha_inicio, fecha_fin]);

    // Obtener gastos totales
    const gastosResult = await pool.query(`
      SELECT COALESCE(SUM(monto), 0) as total_gastos
      FROM gastos 
      WHERE fecha BETWEEN $1 AND $2
    `, [fecha_inicio, fecha_fin]);

    const totalVentas = parseFloat(ventasResult.rows[0].total_ventas);
    const totalInversiones = parseFloat(inversionesResult.rows[0].total_inversiones);
    const totalGastos = parseFloat(gastosResult.rows[0].total_gastos);

    // Calcular ganancias
    const gananciaBruta = totalVentas - totalInversiones;
    const gananciaNeta = gananciaBruta - totalGastos;
    const margenGanancia = totalVentas > 0 ? ((gananciaNeta / totalVentas) * 100) : 0;

    const reporte = {
      periodo: {
        fecha_inicio,
        fecha_fin
      },
      ventas: {
        total: totalVentas,
        formatted: `$${totalVentas.toFixed(2)}`
      },
      inversiones: {
        total: totalInversiones,
        formatted: `$${totalInversiones.toFixed(2)}`
      },
      gastos: {
        total: totalGastos,
        formatted: `$${totalGastos.toFixed(2)}`
      },
      ganancias: {
        bruta: gananciaBruta,
        neta: gananciaNeta,
        margen_porcentaje: margenGanancia,
        bruta_formatted: `$${gananciaBruta.toFixed(2)}`,
        neta_formatted: `$${gananciaNeta.toFixed(2)}`,
        margen_formatted: `${margenGanancia.toFixed(2)}%`
      }
    };

    res.json(reporte);
  } catch (error) {
    console.error('Error al generar reporte de ganancias:', error);
    res.status(500).json({ error: 'Error al generar reporte de ganancias' });
  }
});

// GET - Reporte de ventas diarias
router.get('/ventas-diarias', async (req, res) => {
  try {
    const { fecha_inicio, fecha_fin } = req.query;
    
    if (!fecha_inicio || !fecha_fin) {
      return res.status(400).json({ error: 'Se requieren fecha_inicio y fecha_fin' });
    }

    const result = await pool.query(`
      SELECT 
        fecha,
        COUNT(*) as num_ventas,
        SUM(total) as total_ventas,
        AVG(total) as promedio_venta
      FROM ventas 
      WHERE fecha BETWEEN $1 AND $2
      GROUP BY fecha
      ORDER BY fecha DESC
    `, [fecha_inicio, fecha_fin]);

    const ventasDiarias = result.rows.map(row => ({
      ...row,
      total_ventas: parseFloat(row.total_ventas),
      promedio_venta: parseFloat(row.promedio_venta),
      total_formatted: `$${parseFloat(row.total_ventas).toFixed(2)}`,
      promedio_formatted: `$${parseFloat(row.promedio_venta).toFixed(2)}`
    }));

    res.json(ventasDiarias);
  } catch (error) {
    console.error('Error al generar reporte de ventas diarias:', error);
    res.status(500).json({ error: 'Error al generar reporte de ventas diarias' });
  }
});

// GET - Productos más vendidos
router.get('/productos-vendidos', async (req, res) => {
  try {
    const { fecha_inicio, fecha_fin } = req.query;
    
    let query = `
      SELECT 
        p.id,
        p.nombre,
        p.tipo,
        p.precio,
        SUM(vd.cantidad) as total_vendido,
        SUM(vd.subtotal) as total_ingresos,
        COUNT(DISTINCT v.id) as num_ventas
      FROM productos p
      JOIN venta_detalles vd ON p.id = vd.producto_id
      JOIN ventas v ON vd.venta_id = v.id
    `;
    
    let values = [];
    
    if (fecha_inicio && fecha_fin) {
      query += ' WHERE v.fecha BETWEEN $1 AND $2';
      values = [fecha_inicio, fecha_fin];
    }
    
    query += `
      GROUP BY p.id, p.nombre, p.tipo, p.precio
      ORDER BY total_vendido DESC
      LIMIT 10
    `;

    const result = await pool.query(query, values);

    const productosVendidos = result.rows.map(row => ({
      ...row,
      precio: parseFloat(row.precio),
      total_ingresos: parseFloat(row.total_ingresos),
      precio_formatted: `$${parseFloat(row.precio).toFixed(2)}`,
      ingresos_formatted: `$${parseFloat(row.total_ingresos).toFixed(2)}`
    }));

    res.json(productosVendidos);
  } catch (error) {
    console.error('Error al generar reporte de productos vendidos:', error);
    res.status(500).json({ error: 'Error al generar reporte de productos vendidos' });
  }
});

// GET - Dashboard general
router.get('/dashboard', async (req, res) => {
  try {
    const hoy = new Date().toISOString().split('T')[0];
    
    // Ventas de hoy
    const ventasHoyResult = await pool.query(`
      SELECT COUNT(*) as num_ventas, COALESCE(SUM(total), 0) as total_ventas
      FROM ventas WHERE fecha = $1
    `, [hoy]);

    // Total de productos
    const productosResult = await pool.query(`
      SELECT COUNT(*) as total_productos, SUM(stock) as total_stock
      FROM productos WHERE activo = true
    `);

    // Productos con stock bajo (menos de 5)
    const stockBajoResult = await pool.query(`
      SELECT COUNT(*) as productos_stock_bajo
      FROM productos WHERE activo = true AND stock < 5
    `);

    // Ganancias del mes actual
    const inicioMes = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
    const finMes = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString().split('T')[0];
    
    const gananciasMesResult = await pool.query(`
      SELECT 
        COALESCE(SUM(v.total), 0) as ventas_mes,
        COALESCE((SELECT SUM(monto) FROM inversiones_diarias WHERE fecha BETWEEN $1 AND $2), 0) as inversiones_mes,
        COALESCE((SELECT SUM(monto) FROM gastos WHERE fecha BETWEEN $1 AND $2), 0) as gastos_mes
      FROM ventas v
      WHERE v.fecha BETWEEN $1 AND $2
    `, [inicioMes, finMes]);

    const ventasMes = parseFloat(gananciasMesResult.rows[0].ventas_mes);
    const inversionesMes = parseFloat(gananciasMesResult.rows[0].inversiones_mes);
    const gastosMes = parseFloat(gananciasMesResult.rows[0].gastos_mes);
    const gananciaMes = ventasMes - inversionesMes - gastosMes;

    const dashboard = {
      hoy: {
        fecha: hoy,
        ventas: {
          cantidad: parseInt(ventasHoyResult.rows[0].num_ventas),
          total: parseFloat(ventasHoyResult.rows[0].total_ventas),
          total_formatted: `$${parseFloat(ventasHoyResult.rows[0].total_ventas).toFixed(2)}`
        }
      },
      inventario: {
        total_productos: parseInt(productosResult.rows[0].total_productos),
        total_stock: parseInt(productosResult.rows[0].total_stock),
        productos_stock_bajo: parseInt(stockBajoResult.rows[0].productos_stock_bajo)
      },
      mes_actual: {
        periodo: `${inicioMes} al ${finMes}`,
        ventas: ventasMes,
        inversiones: inversionesMes,
        gastos: gastosMes,
        ganancia_neta: gananciaMes,
        ganancia_formatted: `$${gananciaMes.toFixed(2)}`
      }
    };

    res.json(dashboard);
  } catch (error) {
    console.error('Error al generar dashboard:', error);
    res.status(500).json({ error: 'Error al generar dashboard' });
  }
});

module.exports = router;
