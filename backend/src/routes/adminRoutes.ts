import { Router, type IRouter } from "express";
import {
  getPendingProducts,
  approveProduct,
  getAllUsers,
  toggleUserStatus,
  getAnalytics,
  getAllOrders,
} from "../controllers/adminController.js";
import { authenticate } from "../middlewares/auth.js";
import { requireRole } from "../middlewares/roleGuard.js";

const router: IRouter = Router();

// All admin routes require authentication and ADMIN role
router.use(authenticate, requireRole("ADMIN"));

/**
 * @swagger
 * /api/admin/products/pending:
 *   get:
 *     tags: [Admin]
 *     summary: Get all pending products for approval
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of pending products
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin role required
 */
router.get("/products/pending", getPendingProducts);

/**
 * @swagger
 * /api/admin/products/{id}/approve:
 *   put:
 *     tags: [Admin]
 *     summary: Approve a product
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product approved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin role required
 *       404:
 *         description: Product not found
 */
router.put("/products/:id/approve", approveProduct);

/**
 * @swagger
 * /api/admin/users:
 *   get:
 *     tags: [Admin]
 *     summary: Get all users
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all users
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin role required
 */
router.get("/users", getAllUsers);

/**
 * @swagger
 * /api/admin/users/{id}/toggle:
 *   put:
 *     tags: [Admin]
 *     summary: Enable/disable a user
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User status toggled successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin role required
 *       404:
 *         description: User not found
 */
router.put("/users/:id/toggle", toggleUserStatus);

/**
 * @swagger
 * /api/admin/orders:
 *   get:
 *     tags: [Admin]
 *     summary: Get all orders with filtering and pagination
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [PENDING, CONFIRMED, COMPLETED]
 *         description: Filter orders by status
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by trader name, farmer name, or product name
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Number of orders per page
 *     responses:
 *       200:
 *         description: List of orders with pagination info
 *       400:
 *         description: Invalid filter parameters
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin role required
 */
router.get("/orders", getAllOrders);

/**
 * @swagger
 * /api/admin/analytics:
 *   get:
 *     tags: [Admin]
 *     summary: Get platform analytics
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Platform analytics data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     users:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                           count:
 *                             type: number
 *                     products:
 *                       type: array
 *                     orders:
 *                       type: array
 *                     totalRevenue:
 *                       type: number
 *                     topProducts:
 *                       type: array
 *                     regionalDistribution:
 *                       type: array
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin role required
 */
router.get("/analytics", getAnalytics);

export default router;
