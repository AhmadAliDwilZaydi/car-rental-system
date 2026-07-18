const mongoose = require("mongoose");

/**
 * @swagger
 * components:
 *   schemas:
 *     Car:
 *       type: object
 *       required: [brand, model, year, transmission, fuelType, seats, color, licensePlate, dailyPrice]
 *       properties:
 *         _id:
 *           type: string
 *         brand:
 *           type: string
 *         model:
 *           type: string
 *         year:
 *           type: number
 *         transmission:
 *           type: string
 *           enum: [Manual, Automatic]
 *         fuelType:
 *           type: string
 *         seats:
 *           type: number
 *         color:
 *           type: string
 *         licensePlate:
 *           type: string
 *         dailyPrice:
 *           type: number
 *         status:
 *           type: string
 *           enum: [Available, Rented, Maintenance]
 *         description:
 *           type: string
 *         imageUrl:
 *           type: string
 */
const carSchema = new mongoose.Schema(
  {
    brand: { type: String, required: true, trim: true },
    model: { type: String, required: true, trim: true },
    year: { type: Number, required: true },
    transmission: { type: String, enum: ["Manual", "Automatic"], required: true },
    fuelType: { type: String, required: true, trim: true },
    seats: { type: Number, required: true },
    color: { type: String, required: true },
    licensePlate: { type: String, required: true, unique: true, trim: true },
    dailyPrice: { type: Number, required: true },
    status: {
      type: String,
      enum: ["Available", "Rented", "Maintenance"],
      default: "Available"
    },
    description: { type: String, default: "" },
    imageUrl: { type: String, default: "" },
    imageObjectName: { type: String, default: "" }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Car", carSchema);
