const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// GET - Obtener inversiones por rango de fechas
router.get('/', async (req, res) => {
  try {
    const { fecha_inicio, fecha_fin } = req.query;
    
    let query = 'SELECT * FROM inversiones_diarias';
    let values = [];
    
    if (fecha_inicio && fecha_fin) {
      query += ' WHERE fecha BETWEEN $1 AND $2';
      values = [fecha_inicio, fecha_fin];
    }
    
    query += ' ORDER BY fecha DESC';
    
    const result = await pool.query(query, values);
    res.json(result.rows);
  } catch (error) {
    console.error('Error al obtener inversiones:', error);
    res.status(500).json({ error: 'Error al obtener inversiones' });
  }
});

// POST - Crear nueva inversión diaria
router.post('/', async (req, res) => {
  try {
    const { fecha, monto, descripcion } = req.body;
    
    const result = await pool.query(
      `INSERT INTO inversiones_diarias (fecha, monto, descripcion) 
       VALUES ($1, $2, $3) 
       ON CONFLICT (fecha) 
       DO UPDATE SET monto = $2, descripcion = $3, created_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [fecha, monto, descripcion]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error al crear inversión:', error);
    res.status(500).json({ error: 'Error al crear inversión' });
  }
});

// PUT - Actualizar inversión
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { fecha, monto, descripcion } = req.body;
    
    const result = await pool.query(
      `UPDATE inversiones_diarias 
       SET fecha = $1, monto = $2, descripcion = $3, created_at = CURRENT_TIMESTAMP
       WHERE id = $4 RETURNING *`,
      [fecha, monto, descripcion, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Inversión no encontrada' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al actualizar inversión:', error);
    res.status(500).json({ error: 'Error al actualizar inversión' });
  }
});

// DELETE - Eliminar inversión
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM inversiones_diarias WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Inversión no encontrada' });
    }

    res.json({ message: 'Inversión eliminada correctamente' });
  } catch (error) {
    console.error('Error al eliminar inversión:', error);
    res.status(500).json({ error: 'Error al eliminar inversión' });
  }
});

module.exports = router;
