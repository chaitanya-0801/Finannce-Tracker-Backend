import express from "express";
import { Signup, Login, switchRole,Logout } from "../Controllers/User.js";
import {
  NewTransaction,
  updateTransaction,
  deleteTransaction,
} from "../Controllers/Transaction.js";
import { authorizeRoles } from "../Middelwares/Role.js";
import { isAuthenticated } from "../Middelwares/Auth.js";
import {
  getAllTransaction,
  getFinanceProfile,
  getUserDetails,
} from "../Controllers/GetUserdetails.js";
import { getFilteredTransactions } from "../Controllers/TransactionFilter.js";

import {
  getIncomeExpense,
  getCategoryInsights,
  getMonthlyTrends,
  getRecentTransactions,
} from "../Controllers/Insights.js";

const router = express.Router();


/**
 * @swagger
 * /api/v1/:
 *   get:
 *     summary: Welcome route
 *     description: Returns welcome message
 *     responses:
 *       200:
 *         description: Welcome message
 */
router.get("/", (req, res) => {
  res.send("Welcome");
});

/**
 * @swagger
 * /api/v1/signup:
 *   post:
 *     summary: Register a new user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             email: test@gmail.com
 *             password: 123456
 *             confirmpassword: 123456
 *             role: Viewer
 *     responses:
 *       201:
 *         description: User created successfully
 */
router.post("/signup", Signup);

/**
 * @swagger
 * /api/v1/login:
 *   post:
 *     summary: Login user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             email: test@gmail.com
 *             password: 123456
 *             role: Viewer
 *     responses:
 *       200:
 *         description: Login successful
 */
router.post("/login", Login);


/**
 * @swagger
 * /api/v1/switch-role:
 *   post:
 *     summary: Switch user role
 *     description: Change role of logged-in user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             role: Analyst
 *     responses:
 *       200:
 *         description: Role updated
 *       401:
 *         description: Unauthorized
*/
router.post("/switch-role", isAuthenticated, switchRole);

/**
 * @swagger
 * /api/v1/transaction:
 *   post:
 *     summary: Create a new transaction
 *     description: Admin only
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             amount: 500
 *             type: expense
 *             category: Food
 *     responses:
 *       201:
 *         description: Transaction created
 */
router.post("/transaction", isAuthenticated,authorizeRoles("Admin"), NewTransaction);

/**
 * @swagger
 * /api/v1/transaction/{id}:
 *   put:
 *     summary: Update a transaction
 *     description: Admin only
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Transaction updated
 */
router.put("/transaction/:id", isAuthenticated,authorizeRoles("Admin"), updateTransaction);

/**
 * @swagger
 * /api/v1/transaction/{id}:
 *   delete:
 *     summary: Delete a transaction
 *     description: Admin only
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Transaction deleted
 */
router.delete("/transaction/:id", isAuthenticated,authorizeRoles("Admin"), deleteTransaction);


/**
 * @swagger
 * /api/v1/filter-transactions:
 *   get:
 *     summary: Get filtered transactions
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [income, expense]
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *       - in: query
 *         name: minAmount
 *         schema:
 *           type: number
 *       - in: query
 *         name: maxAmount
 *         schema:
 *           type: number
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           example: 2026-04-01
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           example: 2026-04-05
 *       - in: query
 *         name: page
 *         schema:
 *           type: number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: number
 *     responses:
 *       200:
 *         description: Filtered transactions
 */

router.get(
  "/transactions",
  isAuthenticated,
  authorizeRoles("Admin", "Viewer", "Analyst"),
  getFilteredTransactions,
);

/**
 * @swagger
 * /api/v1/transactions:
 *   get:
 *     summary: Get all transactions
 *     responses:
 *       200:
 *         description: List of transactions
 */
router.get(
  "/finance-profile",
  isAuthenticated,
  authorizeRoles("Admin", "Viewer", "Analyst"),
  getFinanceProfile,
);

/**
 * @swagger
 * /api/v1/finance-profile:
 *   get:
 *     summary: Get finance profile
 *     responses:
 *       200:
 *         description: Finance data
 */
router.get(
  "/user-details",
  isAuthenticated,
  authorizeRoles("Admin", "Viewer", "Analyst"),
  getUserDetails,
);



/**
 * @swagger
 * /api/v1/income-expense:
 *   get:
 *     summary: Get income vs expense data
 *     responses:
 *       200:
 *         description: Income, expense and savings
 */
router.get(
  "/income-expense",
  isAuthenticated,
  authorizeRoles("Analyst", "Admin"),
  getIncomeExpense,
);


/**
 * @swagger
 * /api/v1/category-insights:
 *   get:
 *     summary: Get category-wise spending insights
 *     responses:
 *       200:
 *         description: Category breakdown
 */
router.get(
  "/category-insights",
  isAuthenticated,
  authorizeRoles("Analyst", "Admin"),
  getCategoryInsights,
);



/**
 * @swagger
 * /api/v1/:monthly-trends
 *   get:
 *     summary: Get the monthly trends of the users
 *     responses:
 *       200:
 *         description: Monthly Trends
 */
router.get(
  "/monthly-trends",
  isAuthenticated,
  authorizeRoles("Analyst", "Admin"),
  getMonthlyTrends
);


/**
 * @swagger
 * /api/v1/recent-transactions
 *   get:
 *     summary: Get the recent transactions of the users
 *     responses:
 *       200:
 *         description: Recent 5 Transactions
 */
router.get(
  "/recent-transactions",
  isAuthenticated,
  authorizeRoles("Analyst", "Admin", "Viewer"),
  getRecentTransactions
);


/**
 * @swagger
 * /api/v1/logout:
 *   get:
 *     summary: logout
 *     responses:
 *       200:
 *         description: logout successful
 */
router.get("/logout", Logout);
export default router;
