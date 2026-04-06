import { FinancialRecord } from "../models/FinancialRecord.js";
import { getPaginationParams, buildPaginationMeta } from "../utils/paginate.js";
import AppError from "../utils/AppError.js";

const buildFilterQuery = (query) => {
  const filter = {};

  if (query.type)     filter.type     = query.type;
  if (query.category) filter.category = query.category;

  if (query.from || query.to) {
    filter.date = {};
    if (query.from) filter.date.$gte = new Date(query.from);
    if (query.to)   filter.date.$lte = new Date(new Date(query.to).setHours(23, 59, 59, 999));
  }

  if (query.minAmount || query.maxAmount) {
    filter.amount = {};
    if (query.minAmount) filter.amount.$gte = parseFloat(query.minAmount);
    if (query.maxAmount) filter.amount.$lte = parseFloat(query.maxAmount);
  }

  if (query.search) {
    filter.notes = { $regex: query.search, $options: 'i' };
  }

  return filter;
};


const getAllRecords = async (query) => {
  const { page, limit, skip } = getPaginationParams(query);
  const filter  = buildFilterQuery(query);
  const sortField = query.sortBy || 'date';
  const sortOrder = query.order  === 'asc' ? 1 : -1;

  const [records, total] = await Promise.all([
    FinancialRecord.find(filter)
      .populate('createdBy', 'name email')
      .sort({ [sortField]: sortOrder })
      .skip(skip)
      .limit(limit),
    FinancialRecord.countDocuments(filter),
  ]);

  return { records, pagination: buildPaginationMeta(total, page, limit) };
};


const getRecordById = async (id) => {
  const record = await FinancialRecord.findById(id).populate('createdBy', 'name email');
  if (!record) throw new AppError('Financial record not found.', 404);
  return record;
};


const createRecord = async (data, userId) => {
  const record = await FinancialRecord.create({ ...data, createdBy: userId });
  return await record.populate('createdBy', 'name email');
};


const updateRecord = async (id, updates) => {
  const allowedFields = ['amount', 'type', 'category', 'date', 'notes'];
  const sanitised = {};
  allowedFields.forEach((field) => {
    if (updates[field] !== undefined) sanitised[field] = updates[field];
  });

  const record = await FinancialRecord.findByIdAndUpdate(id, sanitised, {
    new:            true,
    runValidators:  true,
  }).populate('createdBy', 'name email');

  if (!record) throw new AppError('Financial record not found.', 404);
  return record;
};

const deleteRecord = async (id) => {
  const result = await FinancialRecord.findByIdAndUpdate(
    id,
    { isDeleted: true },
    { new: false }
  );
  if (!result) throw new AppError('Financial record not found.', 404);
};

export default { getAllRecords, getRecordById, createRecord, updateRecord, deleteRecord };