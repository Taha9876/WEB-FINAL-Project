const express = require('express');
const router = express.Router();

// GET /api/health/weight/:userId
router.get('/weight/:userId', (req, res) => {
  res.json([
    { date: '2025-03-01', weight: 78.0 },
    { date: '2025-03-10', weight: 76.5 },
    { date: '2025-03-20', weight: 75.3 },
    { date: '2025-03-29', weight: 73.8 },
  ]);
});

// POST /api/health/weight
router.post('/weight', (req, res) => {
  res.json({ message: 'Weight logged', data: req.body });
});

// GET /api/health/exercises/:userId
router.get('/exercises/:userId', (req, res) => {
  res.json([
    { id: 1, name: 'Morning Run', type: 'cardio', duration: 30, calories: 320, date: '2025-03-29' },
    { id: 2, name: 'Weight Training', type: 'strength', duration: 45, calories: 280, date: '2025-03-29' },
  ]);
});

// POST /api/health/exercises
router.post('/exercises', (req, res) => {
  res.json({ message: 'Exercise logged', data: req.body });
});

// GET /api/health/water/:userId
router.get('/water/:userId', (req, res) => {
  res.json({ date: '2025-03-29', glasses: 6, goal: 8 });
});

// POST /api/health/water
router.post('/water', (req, res) => {
  res.json({ message: 'Water intake updated', data: req.body });
});

// GET /api/health/meals/:userId
router.get('/meals/:userId', (req, res) => {
  res.json([
    { id: 1, time: 'Breakfast', name: 'Oatmeal with Banana', calories: 350, protein: 12, carbs: 58, fat: 8 },
    { id: 2, time: 'Lunch', name: 'Grilled Chicken Salad', calories: 480, protein: 38, carbs: 22, fat: 16 },
  ]);
});

// POST /api/health/meals
router.post('/meals', (req, res) => {
  res.json({ message: 'Meal logged', data: req.body });
});

module.exports = router;
