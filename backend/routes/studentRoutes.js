const express = require('express');
const {
  getHealth,
  getDashboardStats,
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  patchStudent,
  deleteStudent,
} = require('../controllers/studentController');

const router = express.Router();

router.get('/health', getHealth);
router.get('/dashboard/stats', getDashboardStats);

router.get('/students', getAllStudents);
router.get('/students/:id', getStudentById);
router.post('/students', createStudent);
router.put('/students/:id', updateStudent);
router.patch('/students/:id', patchStudent);
router.delete('/students/:id', deleteStudent);

module.exports = router;
