const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// GET - Obtener gastos por rango de fechas
router.get('/', async (req, res) => {
  try {
    const { fecha_inicio, fecha_fin } = req.query;
    
    let query = 'SELECT * FROM gastos';
    let values = [];
    
    if (fecha_inicio && fecha_fin) {
      query += ' WHERE fecha BETWEEN $1 AND $2';
      values = [fecha_inicio, fecha_fin];
    }
    
    query += ' ORDER BY fecha DESC, created_at DESC';
    
    const result = await pool.query(query, values);
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener gastos:', error);
    res.status(500).json({ error: 'Error al obtener gastos' });
  }
});

// POST - Crear nuevo gasto
router.post('/', async (req, res) => {
  try {
    const { fecha, concepto, monto, categoria } = req.body;
    
    const result = await pool.query(
      `INSERT INTO gastos (fecha, concepto, monto, categoria) 
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [fecha || new Date().toISOString().split('T')[0], concepto, monto, categoria]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error al crear gasto:', error);
    res.status(500).json({ error: 'Error al crear gasto' });
  }
});

// PUT - Actualizar gasto
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { fecha, concepto, monto, categoria } = req.body;
    
    const result = await pool.query(
      `UPDATE gastos 
       SET fecha = $1, concepto = $2, monto = $3, categoria = $4, created_at = CURRENT_TIMESTAMP
       WHERE id = $5 RETURNING *`,
      [fecha, concepto, monto, categoria, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Gasto no encontrado' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al actualizar gasto:', error);
    res.status(500).json({ error: 'Error al actualizar gasto' });
  }
});

// DELETE - Eliminar gasto
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM gastos WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Gasto no encontrado' });
    }

    res.json({ message: 'Gasto eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar gasto:', error);
    res.status(500).json({ error: 'Error al eliminar gasto' });
  }
});

// GET - Obtener gastos por categoría
router.get('/categorias', async (req, res) => {
  try {
    const { fecha_inicio, fecha_fin } = req.query;
    
    let query = `
      SELECT categoria, COUNT(*) as cantidad, SUM(monto) as total
      FROM gastos
    `;
    let values = [];
    
    if (fecha_inicio && fecha_fin) {
      query += ' WHERE fecha BETWEEN $1 AND $2';
      values = [fecha_inicio, fecha_fin];
    }
    
    query += ' GROUP BY categoria ORDER BY total DESC';
    
    const result = await pool.query(query, values);
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener gastos por categoría:', error);
    res.status(500).json({ error: 'Error al obtener gastos por categoría' });
  }
});

module.exports = router;
