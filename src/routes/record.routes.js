import express from 'express';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import validate from '../middleware/validate.js';
import { createRecordValidators, updateRecordValidators } from '../validators/record.validators.js';
import { getAllRecords, getRecordById, createRecord, updateRecord, deleteRecord } from '../controllers/record.controller.js';

const recordRoutes = express.Router();


// All record routes require authentication
recordRoutes.use(authenticate);

// GET 
recordRoutes.get(
  '/',
  authorize('viewer', 'analyst', 'admin'),
  getAllRecords
);

// GET  
recordRoutes.get(
  '/:id',
  authorize('viewer', 'analyst', 'admin'),
  getRecordById
);

// POST 
recordRoutes.post(
  '/',
  validate(createRecordValidators),
  authorize('admin'),
  createRecord,
  
);

// PUT 
recordRoutes.put(
  '/:id',
  validate(updateRecordValidators),
  authorize('admin'),
  updateRecord
);

// DELETE 
recordRoutes.delete(
  '/:id',
  authorize('admin'),
  deleteRecord
);

export default recordRoutes;