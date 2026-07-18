const express = require("express");
const { body } = require("express-validator");
const carController = require("../controllers/carController");
const auth = require("../middleware/auth");
const validateRequest = require("../middleware/validate");
const upload = require("../middleware/upload");

const router = express.Router();

const carValidators = [
  body("brand").notEmpty(),
  body("model").notEmpty(),
  body("year").isInt({ min: 1900 }),
  body("transmission").isIn(["Manual", "Automatic"]),
  body("fuelType").notEmpty(),
  body("seats").isInt({ min: 1 }),
  body("color").notEmpty(),
  body("licensePlate").notEmpty(),
  body("dailyPrice").isFloat({ min: 1 })
];

/**
 * @swagger
 * /cars:
 *   get:
 *     tags: [Cars]
 *     summary: Get all cars
 *     responses:
 *       200:
 *         description: Car list
 *   post:
 *     tags: [Cars]
 *     summary: Create new car with optional image
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               brand: { type: string }
 *               model: { type: string }
 *               year: { type: integer }
 *               transmission: { type: string, enum: [Manual, Automatic] }
 *               fuelType: { type: string }
 *               seats: { type: integer }
 *               color: { type: string }
 *               licensePlate: { type: string }
 *               dailyPrice: { type: number }
 *               status: { type: string }
 *               description: { type: string }
 *               image: { type: string, format: binary }
 *     responses:
 *       201:
 *         description: Car created
 */
router.get("/", auth, carController.listCars);
router.post("/", auth, upload.single("image"), carValidators, validateRequest, carController.createCar);

/**
 * @swagger
 * /cars/{id}:
 *   get:
 *     tags: [Cars]
 *     summary: Get car detail
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Car detail
 *   put:
 *     tags: [Cars]
 *     summary: Update car and optionally replace image
 *     responses:
 *       200:
 *         description: Car updated
 *   delete:
 *     tags: [Cars]
 *     summary: Delete car and image
 *     responses:
 *       200:
 *         description: Car deleted
 */
router.get("/:id", auth, carController.getCar);
router.put("/:id", auth, upload.single("image"), carController.updateCar);
router.delete("/:id", auth, carController.removeCar);

/**
 * @swagger
 * /cars/{id}/image:
 *   post:
 *     tags: [Cars]
 *     summary: Upload or replace car image (stored in MinIO)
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
 *             required: [image]
 *             properties:
 *               image: { type: string, format: binary }
 *     responses:
 *       200:
 *         description: Image uploaded, car returned with new imageUrl
 *       400:
 *         description: Image file missing
 *       404:
 *         description: Car not found
 *   delete:
 *     tags: [Cars]
 *     summary: Delete car image from MinIO
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Image deleted
 *       404:
 *         description: Car not found
 */
router.post("/:id/image", auth, upload.single("image"), carController.uploadCarImage);
router.delete("/:id/image", auth, carController.removeCarImage);

module.exports = router;
