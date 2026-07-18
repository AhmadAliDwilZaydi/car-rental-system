const express = require("express");
const { body } = require("express-validator");
const customerController = require("../controllers/customerController");
const auth = require("../middleware/auth");
const validateRequest = require("../middleware/validate");

const router = express.Router();

const validators = [
  body("fullName").notEmpty(),
  body("phone").notEmpty(),
  body("email").isEmail(),
  body("address").notEmpty(),
  body("identityNumber").notEmpty()
];

/**
 * @swagger
 * /customers:
 *   get:
 *     tags: [Customers]
 *     summary: Get all customers
 *     responses:
 *       200:
 *         description: Customer list
 *   post:
 *     tags: [Customers]
 *     summary: Create customer
 *     responses:
 *       201:
 *         description: Customer created
 */
router.get("/", auth, customerController.listCustomers);
router.post("/", auth, validators, validateRequest, customerController.createCustomer);

/**
 * @swagger
 * /customers/{id}:
 *   get:
 *     tags: [Customers]
 *     summary: Get customer detail
 *     responses:
 *       200:
 *         description: Customer detail
 *   put:
 *     tags: [Customers]
 *     summary: Update customer
 *     responses:
 *       200:
 *         description: Customer updated
 *   delete:
 *     tags: [Customers]
 *     summary: Delete customer
 *     responses:
 *       200:
 *         description: Customer deleted
 */
router.get("/:id", auth, customerController.getCustomer);
router.put("/:id", auth, customerController.updateCustomer);
router.delete("/:id", auth, customerController.removeCustomer);

module.exports = router;
