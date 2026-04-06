import { FinancialRecord } from "../models/FinancialRecord.js";

const getSummaryStats = async (filters = {}) => {
  const matchStage = { isDeleted: { $ne: true } };
  if (filters.from || filters.to) {
    matchStage.date = {};
    if (filters.from) matchStage.date.$gte = new Date(filters.from);
    if (filters.to)   matchStage.date.$lte = new Date(filters.to);
  }

  const result = await FinancialRecord.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id:          '$type',
        total:        { $sum: '$amount' },
        count:        { $sum: 1 },
        avgAmount:    { $avg: '$amount' },
      },
    },
  ]);

  const stats = { income: 0, expense: 0, incomeCount: 0, expenseCount: 0 };
  result.forEach((r) => {
    if (r._id === 'income')  { stats.income  = r.total; stats.incomeCount  = r.count; }
    if (r._id === 'expense') { stats.expense = r.total; stats.expenseCount = r.count; }
  });

  stats.netBalance   = parseFloat((stats.income - stats.expense).toFixed(2));
  stats.income       = parseFloat(stats.income.toFixed(2));
  stats.expense      = parseFloat(stats.expense.toFixed(2));
  stats.totalRecords = stats.incomeCount + stats.expenseCount;

  return stats;
};

const getCategoryBreakdown = async (filters = {}) => {
  const matchStage = { isDeleted: { $ne: true } };
  if (filters.type) matchStage.type = filters.type;
  if (filters.from || filters.to) {
    matchStage.date = {};
    if (filters.from) matchStage.date.$gte = new Date(filters.from);
    if (filters.to)   matchStage.date.$lte = new Date(filters.to);
  }

  const result = await FinancialRecord.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id:   { category: '$category', type: '$type' },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    { $sort: { total: -1 } },
    {
      $project: {
        _id:      0,
        category: '$_id.category',
        type:     '$_id.type',
        total:    { $round: ['$total', 2] },
        count:    1,
      },
    },
  ]);

  return result;
};

const getMonthlyTrends = async (months = 12) => {
  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - (months - 1));
  startDate.setDate(1);
  startDate.setHours(0, 0, 0, 0);

  const result = await FinancialRecord.aggregate([
    {
      $match: {
        isDeleted: { $ne: true },
        date:      { $gte: startDate },
      },
    },
    {
      $group: {
        _id: {
          year:  { $year:  '$date' },
          month: { $month: '$date' },
          type:  '$type',
        },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  // Reshape into { year, month, income, expense, net } per period
  const map = {};
  result.forEach(({ _id, total }) => {
    const key = `${_id.year}-${String(_id.month).padStart(2, '0')}`;
    if (!map[key]) map[key] = { year: _id.year, month: _id.month, period: key, income: 0, expense: 0 };
    map[key][_id.type] = parseFloat(total.toFixed(2));
  });

  return Object.values(map)
    .sort((a, b) => a.period.localeCompare(b.period))
    .map((m) => ({ ...m, net: parseFloat((m.income - m.expense).toFixed(2)) }));
};


const getRecentActivity = async (limit = 10) => {
  const records = await FinancialRecord.find()
    .populate('createdBy', 'name email')
    .sort({ date: -1 })
    .limit(Math.min(limit, 50)); 

  return records;
};

const getWeeklyTrends = async (weeks = 8) => {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - weeks * 7);
  startDate.setHours(0, 0, 0, 0);

  const result = await FinancialRecord.aggregate([
    {
      $match: {
        isDeleted: { $ne: true },
        date:      { $gte: startDate },
      },
    },
    {
      $group: {
        _id: {
          week: { $isoWeek: '$date' },
          year: { $isoWeekYear: '$date' },
          type: '$type',
        },
        total: { $sum: '$amount' },
      },
    },
    { $sort: { '_id.year': 1, '_id.week': 1 } },
  ]);

  const map = {};
  result.forEach(({ _id, total }) => {
    const key = `${_id.year}-W${String(_id.week).padStart(2, '0')}`;
    if (!map[key]) map[key] = { year: _id.year, week: _id.week, period: key, income: 0, expense: 0 };
    map[key][_id.type] = parseFloat(total.toFixed(2));
  });

  return Object.values(map)
    .sort((a, b) => a.period.localeCompare(b.period))
    .map((w) => ({ ...w, net: parseFloat((w.income - w.expense).toFixed(2)) }));
};

export default { getSummaryStats, getCategoryBreakdown, getMonthlyTrends, getRecentActivity, getWeeklyTrends };