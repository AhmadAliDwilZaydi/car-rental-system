const mongoose = require("mongoose");

/**
 * @swagger
 * components:
 *   schemas:
 *     Rental:
 *       type: object
 *       required: [customer, car, rentDate, returnDate]
 *       properties:
 *         _id:
 *           type: string
 *         customer:
 *           type: string
 *         car:
 *           type: string
 *         rentDate:
 *           type: string
 *           format: date-time
 *         returnDate:
 *           type: string
 *           format: date-time
 *         totalPrice:
 *           type: number
 *         status:
 *           type: string
 *           enum: [Pending, Active, Returned, Cancelled]
 *         notes:
 *           type: string
 */
const rentalSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: true },
    car: { type: mongoose.Schema.Types.ObjectId, ref: "Car", required: true },
    rentDate: { type: Date, required: true },
    returnDate: { type: Date, required: true },
    totalPrice: { type: Number, required: true },
    status: {
      type: String,
      enum: ["Pending", "Active", "Returned", "Cancelled"],
      default: "Pending"
    },
    notes: { type: String, default: "" }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Rental", rentalSchema);
