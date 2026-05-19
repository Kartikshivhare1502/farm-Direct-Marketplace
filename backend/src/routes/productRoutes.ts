import { Router, type IRouter } from "express";
import {
  createProduct,
  getProducts,
  getProductById,
  getMyProducts,
  updateProduct,
} from "../controllers/productController.js";
import { authenticate } from "../middlewares/auth.js";
import { requireRole } from "../middlewares/roleGuard.js";
import { upload } from "../middlewares/upload.js";
import {
  createProductValidation,
  updateProductValidation,
} from "../middlewares/validator.js";

const router: IRouter = Router();

/**
 * @swagger
 * /api/products:
 *   get:
 *     tags: [Products]
 *     summary: Get all approved products (public)
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: List of approved products
 */
router.get("/", getProducts);

/**
 * @swagger
 * /api/products/my-products:
 *   get:
 *     tags: [Products]
 *     summary: Get farmer's own products
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of farmer's products
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Farmer role required
 */
router.get("/my-products", authenticate, requireRole("FARMER"), getMyProducts);

/**
 * @swagger
 * /api/products/{id}:
 *   get:
 *     tags: [Products]
 *     summary: Get product by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product details
 *       404:
 *         description: Product not found
 */
router.get("/:id", getProductById);

/**
 * @swagger
 * /api/products:
 *   post:
 *     tags: [Products]
 *     summary: Create a new product (Farmer only)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - description
 *               - category
 *               - price
 *               - priceUnit
 *               - quantity
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               category:
 *                 type: string
 *               price:
 *                 type: number
 *               priceUnit:
 *                 type: string
 *                 enum: [per kg, per quintal, per nos]
 *               quantity:
 *                 type: number
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Product created successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Farmer role required
 */
router.post(
  "/",
  authenticate,
  requireRole("FARMER"),
  upload.array("images", 5),
  createProductValidation,
  createProduct,
);

/**
 * @swagger
 * /api/products/{id}:
 *   put:
 *     tags: [Products]
 *     summary: Update product (Farmer only, own products)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               category:
 *                 type: string
 *               price:
 *                 type: number
 *               priceUnit:
 *                 type: string
 *                 enum: [per kg, per quintal, per nos]
 *               quantity:
 *                 type: number
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       200:
 *         description: Product updated successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Product not found
 */
router.put(
  "/:id",
  authenticate,
  requireRole("FARMER"),
  upload.array("images", 5),
  updateProductValidation,
  updateProduct,
);

export default router;
