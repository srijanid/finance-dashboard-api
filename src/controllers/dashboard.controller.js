import dashboardService from "../services/dashboard.service.js";
import { sendSuccess } from "../utils/apiResponse.js";

export const getSummary = async (req, res, next) => {
  try {
    const { from, to } = req.query;
    const stats = await dashboardService.getSummaryStats({ from, to });
    sendSuccess(res, stats, 'Summary fetched successfully.');
  } catch (err) {
    next(err);
  }
};

export const getCategoryBreakdown = async (req, res, next) => {
  try {
    const { type, from, to } = req.query;
    const breakdown = await dashboardService.getCategoryBreakdown({ type, from, to });
    sendSuccess(res, { breakdown }, 'Category breakdown fetched successfully.');
  } catch (err) {
    next(err);
  }
};

export const getMonthlyTrends = async (req, res, next) => {
  try {
    const months = Math.min(24, parseInt(req.query.months, 10) || 12);
    const trends = await dashboardService.getMonthlyTrends(months);
    sendSuccess(res, { trends }, 'Monthly trends fetched successfully.');
  } catch (err) {
    next(err);
  }
};

export const getWeeklyTrends = async (req, res, next) => {
  try {
    const weeks = Math.min(52, parseInt(req.query.weeks, 10) || 8);
    const trends = await dashboardService.getWeeklyTrends(weeks);
    sendSuccess(res, { trends }, 'Weekly trends fetched successfully.');
  } catch (err) {
    next(err);
  }
};

export const getRecentActivity = async (req, res, next) => {
  try {
    const limit   = Math.min(50, parseInt(req.query.limit, 10) || 10);
    const records = await dashboardService.getRecentActivity(limit);
    sendSuccess(res, { records }, 'Recent activity fetched successfully.');
  } catch (err) {
    next(err);
  }
};