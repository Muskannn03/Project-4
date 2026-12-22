const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const app = require('../app');
const Student = require('../models/Student');

let mongoServer;

const samplePayload = {
  firstName: 'Aarav',
  lastName: 'Sharma',
  email: 'aarav.sharma@example.com',
  phone: '+91 98765 43210',
  course: 'Full Stack Web Development',
  enrollmentDate: '2026-01-15',
  status: 'Active',
};

describe('Student Management REST API (MongoDB + Mongoose)', () => {
  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
    await Student.syncIndexes();
  });

  after(async () => {
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  beforeEach(async () => {
    await Student.deleteMany({});
  });

  it('GET /api/health returns 200 when MongoDB is connected', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.database, 'connected');
  });

  it('POST /api/students creates a new student in MongoDB', async () => {
    const res = await request(app).post('/api/students').send(samplePayload);
    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.email, 'aarav.sharma@example.com');
    assert.ok(res.body.data.id);
  });

  it('POST /api/students returns 409 for duplicate email', async () => {
    await Student.create(samplePayload);
    const res = await request(app).post('/api/students').send(samplePayload);
    assert.equal(res.status, 409);
    assert.equal(res.body.success, false);
  });

  it('GET /api/students supports search and pagination', async () => {
    await Student.create([
      samplePayload,
      {
        firstName: 'Priya',
        lastName: 'Verma',
        email: 'priya.verma@example.com',
        phone: '+91 98765 11111',
        course: 'Data Science',
        status: 'Inactive',
      },
    ]);

    const res = await request(app).get('/api/students?page=1&limit=10&search=Aarav');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.length, 1);
    assert.equal(res.body.pagination.total, 1);
  });

  it('GET /api/students/:id returns a student by ObjectId', async () => {
    const created = await Student.create(samplePayload);
    const res = await request(app).get(`/api/students/${created.id}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.firstName, 'Aarav');
  });

  it('GET /api/students/:id returns 400 for invalid ObjectId', async () => {
    const res = await request(app).get('/api/students/invalid-id');
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });

  it('GET /api/students/:id returns 404 for missing student', async () => {
    const missingId = new mongoose.Types.ObjectId().toString();
    const res = await request(app).get(`/api/students/${missingId}`);
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
  });

  it('PUT /api/students/:id updates a student record', async () => {
    const created = await Student.create(samplePayload);
    const res = await request(app)
      .put(`/api/students/${created.id}`)
      .send({ ...samplePayload, course: 'Cloud Computing' });

    assert.equal(res.status, 200);
    assert.equal(res.body.data.course, 'Cloud Computing');
  });

  it('PATCH /api/students/:id partially updates a student', async () => {
    const created = await Student.create(samplePayload);
    const res = await request(app)
      .patch(`/api/students/${created.id}`)
      .send({ status: 'Inactive' });

    assert.equal(res.status, 200);
    assert.equal(res.body.data.status, 'Inactive');
  });

  it('DELETE /api/students/:id deletes a student', async () => {
    const created = await Student.create(samplePayload);
    const res = await request(app).delete(`/api/students/${created.id}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);

    const found = await Student.findById(created.id);
    assert.equal(found, null);
  });

  it('GET /api/dashboard/stats returns accurate MongoDB aggregations', async () => {
    await Student.create([
      samplePayload,
      {
        firstName: 'Priya',
        lastName: 'Verma',
        email: 'priya.verma@example.com',
        course: 'Data Science',
        status: 'Inactive',
      },
    ]);

    const res = await request(app).get('/api/dashboard/stats');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.total_students, 2);
    assert.equal(res.body.data.active_students, 1);
    assert.equal(res.body.data.inactive_students, 1);
    assert.equal(res.body.data.recent_students.length, 2);
  });
});
