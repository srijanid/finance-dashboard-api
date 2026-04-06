import mongoose from "mongoose";
import recordService from "../services/record.service.js";
import { sendSuccess } from "../utils/apiResponse.js";
import AppError from "../utils/AppError.js";

export const getAllRecords = async (req, res, next) => {
  try {
    const { records, pagination } = await recordService.getAllRecords(req.query);
    sendSuccess(res, { records }, 'Records fetched successfully.', 200, pagination);
  } catch (err) {
    next(err);
  }
};

export const getRecordById = async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError('Invalid ID format', 400));
  }

  try {
    const record = await recordService.getRecordById(req.params.id);
    sendSuccess(res, { record }, 'Record fetched successfully.');
  } catch (err) {
    next(err);
  }
};


export const createRecord = async (req, res, next) => {
  try {
    const record = await recordService.createRecord(req.body, req.user._id);
    sendSuccess(res, { record }, 'Record created successfully.', 201);
  } catch (err) {
    next(err);
  }
};

export const updateRecord = async (req, res, next) => {
  try {
    const record = await recordService.updateRecord(req.params.id, req.body);
    sendSuccess(res, { record }, 'Record updated successfully.');
  } catch (err) {
    next(err);
  }
};

export const deleteRecord = async (req, res, next) => {
  try {
    await recordService.deleteRecord(req.params.id);
    sendSuccess(res, null, 'Record deleted successfully.');
  } catch (err) {
    next(err);
  }
};
