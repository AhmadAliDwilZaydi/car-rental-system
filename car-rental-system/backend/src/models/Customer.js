const mongoose = require("mongoose");

/**
 * @swagger
 * components:
 *   schemas:
 *     Customer:
 *       type: object
 *       required: [fullName, phone, email, address, identityNumber]
 *       properties:
 *         _id:
 *           type: string
 *         fullName:
 *           type: string
 *         phone:
 *           type: string
 *         email:
 *           type: string
 *         address:
 *           type: string
 *         identityNumber:
 *           type: string
 */
const customerSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    address: { type: String, required: true, trim: true },
    identityNumber: { type: String, required: true, unique: true, trim: true }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Customer", customerSchema);
