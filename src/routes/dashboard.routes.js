import express from 'express';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import { getSummary, getCategoryBreakdown, getMonthlyTrends, getWeeklyTrends, getRecentActivity } from '../controllers/dashboard.controller.js';

const dashboardRoutes = express.Router();

dashboardRoutes.use(authenticate);

// GET 
dashboardRoutes.get('/summary',         authorize('analyst', 'admin'), getSummary);

// GET 
dashboardRoutes.get('/categories',      authorize('analyst', 'admin'), getCategoryBreakdown);

// GET 
dashboardRoutes.get('/trends/monthly',  authorize('analyst', 'admin'), getMonthlyTrends);

// GET 
dashboardRoutes.get('/trends/weekly',   authorize('analyst', 'admin'), getWeeklyTrends);

// GET 
dashboardRoutes.get('/recent',          authorize('viewer', 'analyst', 'admin'), getRecentActivity);

export default dashboardRoutes;