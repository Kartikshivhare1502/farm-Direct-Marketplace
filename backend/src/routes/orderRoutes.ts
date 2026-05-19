import { Router, type IRouter } from "express";
import {
  createOrder,
  getPlacedOrders,
  getReceivedOrders,
  acceptOrder,
  rejectOrder,
} from "../controllers/orderController.js";
import { authenticate } from "../middlewares/auth.js";
import { requireRole } from "../middlewares/roleGuard.js";
import { createOrderValidation } from "../middlewares/validator.js";

const router: IRouter = Router();

/**
 * @swagger
 * /api/orders:
 *   post:
 *     tags: [Orders]
 *     summary: Place a new order (Trader only)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *               - quantity
 *             properties:
 *               productId:
 *                 type: string
 *               quantity:
 *                 type: number
 *                 minimum: 1
 *     responses:
 *       201:
 *         description: Order placed successfully
 *       400:
 *         description: Validation error or insufficient quantity
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Trader role required
 *       404:
 *         description: Product not found
 */
router.post(
  "/",
  authenticate,
  requireRole("TRADER"),
  createOrderValidation,
  createOrder,
);

/**
 * @swagger
 * /api/orders/placed:
 *   get:
 *     tags: [Orders]
 *     summary: Get trader's placed orders
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of placed orders
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Trader role required
 */
router.get("/placed", authenticate, requireRole("TRADER"), getPlacedOrders);

/**
 * @swagger
 * /api/orders/received:
 *   get:
 *     tags: [Orders]
 *     summary: Get farmer's received orders
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of received orders
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Farmer role required
 */
router.get("/received", authenticate, requireRole("FARMER"), getReceivedOrders);

/**
 * @swagger
 * /api/orders/{id}/accept:
 *   patch:
 *     tags: [Orders]
 *     summary: Accept a pending order (Farmer only)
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
 *         description: Order accepted successfully
 *       400:
 *         description: Order is not in PENDING status
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Not the product owner
 *       404:
 *         description: Order not found
 */
router.patch("/:id/accept", authenticate, requireRole("FARMER"), acceptOrder);

/**
 * @swagger
 * /api/orders/{id}/reject:
 *   patch:
 *     tags: [Orders]
 *     summary: Reject a pending order (Farmer only)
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
 *         description: Order rejected successfully
 *       400:
 *         description: Order is not in PENDING status
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Not the product owner
 *       404:
 *         description: Order not found
 */
router.patch("/:id/reject", authenticate, requireRole("FARMER"), rejectOrder);

export default router;
