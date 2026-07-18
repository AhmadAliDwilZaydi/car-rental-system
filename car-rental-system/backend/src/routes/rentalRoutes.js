const express = require("express");
const { body } = require("express-validator");
const rentalController = require("../controllers/rentalController");
const auth = require("../middleware/auth");
const validateRequest = require("../middleware/validate");

const router = express.Router();

const validators = [
  body("customer").isMongoId(),
  body("car").isMongoId(),
  body("rentDate").isISO8601(),
  body("returnDate").isISO8601(),
  body("status").optional().isIn(["Pending", "Active", "Returned", "Cancelled"])
];

/**
 * @swagger
 * /rentals:
 *   get:
 *     tags: [Rentals]
 *     summary: Get all rentals
 *     responses:
 *       200:
 *         description: Rental list
 *   post:
 *     tags: [Rentals]
 *     summary: Create rental
 *     responses:
 *       201:
 *         description: Rental created
 */
router.get("/", auth, rentalController.listRentals);
router.post("/", auth, validators, validateRequest, rentalController.createRental);

/**
 * @swagger
 * /rentals/{id}:
 *   get:
 *     tags: [Rentals]
 *     summary: Get rental detail
 *     responses:
 *       200:
 *         description: Rental detail
 *   put:
 *     tags: [Rentals]
 *     summary: Update rental
 *     responses:
 *       200:
 *         description: Rental updated
 *   delete:
 *     tags: [Rentals]
 *     summary: Delete rental
 *     responses:
 *       200:
 *         description: Rental deleted
 */
router.get("/:id", auth, rentalController.getRental);
router.put("/:id", auth, rentalController.updateRental);
router.delete("/:id", auth, rentalController.removeRental);

module.exports = router;
