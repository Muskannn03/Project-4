const mongoose = require('mongoose');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[\d\s\-()]{7,20}$/;
const VALID_STATUSES = ['Active', 'Inactive'];

const sanitizeString = (value) => (typeof value === 'string' ? value.trim() : '');

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const normalizeStatus = (value) => {
  const s = sanitizeString(value).toLowerCase();
  if (s === 'active') return 'Active';
  if (s === 'inactive') return 'Inactive';
  return sanitizeString(value);
};

const validateStudentPayload = (body = {}, { partial = false } = {}) => {
  const errors = {};
  const data = {};

  if (!partial || body.firstName !== undefined) {
    const firstName = sanitizeString(body.firstName);
    if (!firstName) {
      errors.firstName = 'First name is required.';
    } else if (firstName.length < 2 || firstName.length > 100) {
      errors.firstName = 'First name must be between 2 and 100 characters.';
    } else {
      data.firstName = firstName;
    }
  }

  if (!partial || body.lastName !== undefined) {
    const lastName = sanitizeString(body.lastName);
    if (!lastName) {
      errors.lastName = 'Last name is required.';
    } else if (lastName.length < 2 || lastName.length > 100) {
      errors.lastName = 'Last name must be between 2 and 100 characters.';
    } else {
      data.lastName = lastName;
    }
  }

  if (!partial || body.email !== undefined) {
    const email = sanitizeString(body.email).toLowerCase();
    if (!email) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(email) || email.length > 255) {
      errors.email = 'Please provide a valid email address.';
    } else {
      data.email = email;
    }
  }

  if (body.phone !== undefined) {
    const phone = sanitizeString(body.phone);
    if (phone && !PHONE_REGEX.test(phone)) {
      errors.phone = 'Please provide a valid phone number (7-20 digits).';
    } else {
      data.phone = phone;
    }
  }

  if (!partial || body.course !== undefined) {
    const course = sanitizeString(body.course);
    if (!course) {
      errors.course = 'Course is required.';
    } else if (course.length < 2 || course.length > 150) {
      errors.course = 'Course must be between 2 and 150 characters.';
    } else {
      data.course = course;
    }
  }

  if (body.enrollmentDate !== undefined) {
    const raw = sanitizeString(body.enrollmentDate);
    if (raw) {
      const parsed = new Date(raw);
      if (Number.isNaN(parsed.getTime())) {
        errors.enrollmentDate = 'Enrollment date must be a valid date.';
      } else {
        data.enrollmentDate = parsed;
      }
    }
  }

  if (body.status !== undefined) {
    const status = normalizeStatus(body.status);
    if (!VALID_STATUSES.includes(status)) {
      errors.status = "Status must be either 'Active' or 'Inactive'.";
    } else {
      data.status = status;
    }
  } else if (!partial) {
    data.status = 'Active';
  }

  if (partial && Object.keys(data).length === 0 && Object.keys(errors).length === 0) {
    errors.body = 'At least one valid field must be provided for update.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data,
  };
};

module.exports = {
  isValidObjectId,
  validateStudentPayload,
};
