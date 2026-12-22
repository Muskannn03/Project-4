const mongoose = require('mongoose');
const Student = require('../models/Student');
const {
  isValidObjectId,
  validateStudentPayload,
} = require('../validators/studentValidator');

const createHttpError = (statusCode, message, errors = null) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  if (errors) err.errors = errors;
  return err;
};

/**
 * GET /api/health
 */
const getHealth = async (req, res, next) => {
  try {
    const isConnected = mongoose.connection.readyState === 1;
    if (!isConnected) {
      return res.status(503).json({
        success: false,
        status: 'error',
        database: 'disconnected',
      });
    }

    await mongoose.connection.db.admin().ping();
    res.status(200).json({
      success: true,
      status: 'ok',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/dashboard/stats
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const [totalStudents, activeStudents, inactiveStudents, recentStudents, courseStats] =
      await Promise.all([
        Student.countDocuments(),
        Student.countDocuments({ status: 'Active' }),
        Student.countDocuments({ status: 'Inactive' }),
        Student.find()
          .sort({ createdAt: -1 })
          .limit(5),
        Student.aggregate([
          { $group: { _id: '$course', count: { $sum: 1 } } },
          { $sort: { count: -1, _id: 1 } },
          { $limit: 6 },
          { $project: { _id: 0, course: '$_id', count: 1 } },
        ]),
      ]);

    res.status(200).json({
      success: true,
      data: {
        total_students: totalStudents,
        active_students: activeStudents,
        inactive_students: inactiveStudents,
        recent_students: recentStudents,
        course_stats: courseStats,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/students
 */
const getAllStudents = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const statusParam = typeof req.query.status === 'string' ? req.query.status.trim().toLowerCase() : '';

    const filter = {};

    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { firstName: regex },
        { lastName: regex },
        { email: regex },
        { course: regex },
      ];
    }

    if (statusParam === 'active') {
      filter.status = 'Active';
    } else if (statusParam === 'inactive') {
      filter.status = 'Inactive';
    }

    const [total, students] = await Promise.all([
      Student.countDocuments(filter),
      Student.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    res.status(200).json({
      success: true,
      data: students,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/students/:id
 */
const getStudentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      throw createHttpError(400, 'Invalid student ID format.');
    }

    const student = await Student.findById(id);
    if (!student) {
      throw createHttpError(404, `Student with ID ${id} not found.`);
    }

    res.status(200).json({
      success: true,
      data: student,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/students
 */
const createStudent = async (req, res, next) => {
  try {
    const { isValid, errors, data } = validateStudentPayload(req.body || {});
    if (!isValid) {
      throw createHttpError(400, 'Validation failed.', errors);
    }

    const student = await Student.create(data);

    res.status(201).json({
      success: true,
      message: 'Student created successfully.',
      data: student,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/students/:id
 */
const updateStudent = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      throw createHttpError(400, 'Invalid student ID format.');
    }

    const { isValid, errors, data } = validateStudentPayload(req.body || {});
    if (!isValid) {
      throw createHttpError(400, 'Validation failed.', errors);
    }

    const student = await Student.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });

    if (!student) {
      throw createHttpError(404, `Student with ID ${id} not found.`);
    }

    res.status(200).json({
      success: true,
      message: 'Student updated successfully.',
      data: student,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/students/:id
 */
const patchStudent = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      throw createHttpError(400, 'Invalid student ID format.');
    }

    const { isValid, errors, data } = validateStudentPayload(req.body || {}, { partial: true });
    if (!isValid) {
      throw createHttpError(400, 'Validation failed.', errors);
    }

    const student = await Student.findByIdAndUpdate(id, { $set: data }, {
      new: true,
      runValidators: true,
    });

    if (!student) {
      throw createHttpError(404, `Student with ID ${id} not found.`);
    }

    res.status(200).json({
      success: true,
      message: 'Student updated successfully.',
      data: student,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/students/:id
 */
const deleteStudent = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      throw createHttpError(400, 'Invalid student ID format.');
    }

    const student = await Student.findByIdAndDelete(id);
    if (!student) {
      throw createHttpError(404, `Student with ID ${id} not found.`);
    }

    res.status(200).json({
      success: true,
      message: 'Student deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getHealth,
  getDashboardStats,
  getAllStudents,
  getStudentById,
  createStudent,
  updateStudent,
  patchStudent,
  deleteStudent,
};
