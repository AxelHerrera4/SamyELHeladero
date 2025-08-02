const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// GET - Obtener todas las ventas
router.get('/', async (req, res) => {
  try {
    const { fecha_inicio, fecha_fin } = req.query;
    
    let query = `
      SELECT v.*, 
             COUNT(vd.id) as total_items,
             SUM(vd.cantidad) as total_cantidad
      FROM ventas v
      LEFT JOIN venta_detalles vd ON v.id = vd.venta_id
    `;
    
    let values = [];
    
    if (fecha_inicio && fecha_fin) {
      query += ' WHERE v.fecha BETWEEN $1 AND $2';
      values = [fecha_inicio, fecha_fin];
    }
    
    query += ' GROUP BY v.id ORDER BY v.fecha DESC, v.created_at DESC';
    
    const result = await pool.query(query, values);
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener ventas:', error);
    res.status(500).json({ error: 'Error al obtener ventas' });
  }
});

// GET - Obtener detalle de una venta
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Obtener datos de la venta
    const ventaResult = await pool.query('SELECT * FROM ventas WHERE id = $1', [id]);
    
    if (ventaResult.rows.length === 0) {
      return res.status(404).json({ error: 'Venta no encontrada' });
    }
    
    // Obtener detalles de la venta
    const detallesResult = await pool.query(`
      SELECT vd.*, p.nombre as producto_nombre, p.tipo as producto_tipo
      FROM venta_detalles vd
      JOIN productos p ON vd.producto_id = p.id
      WHERE vd.venta_id = $1
    `, [id]);
    
    const venta = {
      ...ventaResult.rows[0],
      detalles: detallesResult.rows
    };
    
    res.json(venta);
  } catch (error) {
    console.error('Error al obtener venta:', error);
    res.status(500).json({ error: 'Error al obtener venta' });
  }
});

// POST - Crear nueva venta
router.post('/', async (req, res) => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    const { fecha, productos } = req.body;
    
    // Calcular total
    const total = productos.reduce((sum, item) => sum + (item.precio_unitario * item.cantidad), 0);
    
    // Crear venta
    const ventaResult = await client.query(
      'INSERT INTO ventas (fecha, total) VALUES ($1, $2) RETURNING *',
      [fecha || new Date().toISOString().split('T')[0], total]
    );
    
    const ventaId = ventaResult.rows[0].id;
    
    // Crear detalles de venta y actualizar stock
    for (const producto of productos) {
      // Verificar stock disponible
      const stockResult = await client.query(
        'SELECT stock FROM productos WHERE id = $1',
        [producto.producto_id]
      );
      
      if (stockResult.rows.length === 0) {
        throw new Error(`Producto con ID ${producto.producto_id} no encontrado`);
      }
      
      if (stockResult.rows[0].stock < producto.cantidad) {
        throw new Error(`Stock insuficiente para el producto ID ${producto.producto_id}`);
      }
      
      // Crear detalle de venta
      await client.query(`
        INSERT INTO venta_detalles (venta_id, producto_id, cantidad, precio_unitario, subtotal)
        VALUES ($1, $2, $3, $4, $5)
      `, [ventaId, producto.producto_id, producto.cantidad, producto.precio_unitario, producto.precio_unitario * producto.cantidad]);
      
      // Actualizar stock
      await client.query(
        'UPDATE productos SET stock = stock - $1 WHERE id = $2',
        [producto.cantidad, producto.producto_id]
      );
    }
    
    await client.query('COMMIT');
    
    // Obtener la venta completa con detalles
    const ventaCompleta = await pool.query(`
      SELECT v.*, 
             json_agg(
               json_build_object(
                 'id', vd.id,
                 'producto_id', vd.producto_id,
                 'producto_nombre', p.nombre,
                 'cantidad', vd.cantidad,
                 'precio_unitario', vd.precio_unitario,
                 'subtotal', vd.subtotal
               )
             ) as detalles
      FROM ventas v
      LEFT JOIN venta_detalles vd ON v.id = vd.venta_id
      LEFT JOIN productos p ON vd.producto_id = p.id
      WHERE v.id = $1
      GROUP BY v.id
    `, [ventaId]);
    
    res.status(201).json(ventaCompleta.rows[0]);
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error al crear venta:', error);
    res.status(500).json({ error: error.message || 'Error al crear venta' });
  } finally {
    client.release();
  }
});

// DELETE - Eliminar venta (y restaurar stock)
router.delete('/:id', async (req, res) => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    const { id } = req.params;
    
    // Obtener detalles de venta para restaurar stock
    const detallesResult = await client.query(
      'SELECT producto_id, cantidad FROM venta_detalles WHERE venta_id = $1',
      [id]
    );
    
    // Restaurar stock
    for (const detalle of detallesResult.rows) {
      await client.query(
        'UPDATE productos SET stock = stock + $1 WHERE id = $2',
        [detalle.cantidad, detalle.producto_id]
      );
    }
    
    // Eliminar venta (cascade eliminará los detalles)
    const result = await client.query('DELETE FROM ventas WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      throw new Error('Venta no encontrada');
    }
    
    await client.query('COMMIT');
    res.json({ message: 'Venta eliminada correctamente' });
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error al eliminar venta:', error);
    res.status(500).json({ error: error.message || 'Error al eliminar venta' });
  } finally {
    client.release();
  }
});

module.exports = router;
