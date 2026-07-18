const { StatusCodes } = require("http-status-codes");
const Rental = require("../models/Rental");
const Car = require("../models/Car");
const ApiError = require("../utils/apiError");
const { calculateRentalPrice } = require("../utils/rentalPrice");

async function listRentals(query) {
  const { status = "", page = 1, limit = 10 } = query;
  const filter = status ? { status } : {};

  const skip = (Number(page) - 1) * Number(limit);

  const [items, total] = await Promise.all([
    Rental.find(filter)
      .populate("customer")
      .populate("car")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Rental.countDocuments(filter)
  ]);

  return {
    items,
    meta: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / Number(limit)) || 1
    }
  };
}

async function getRentalById(id) {
  const rental = await Rental.findById(id).populate("customer").populate("car");
  if (!rental) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Rental not found");
  }
  return rental;
}

async function createRental(payload) {
  const car = await Car.findById(payload.car);
  if (!car) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Car not found");
  }

  const totalPrice = calculateRentalPrice(car.dailyPrice, payload.rentDate, payload.returnDate);

  const rental = await Rental.create({
    ...payload,
    totalPrice
  });

  if (["Pending", "Active"].includes(rental.status)) {
    car.status = "Rented";
    await car.save();
  }

  return getRentalById(rental._id);
}

async function updateRental(id, payload) {
  const rental = await Rental.findById(id);
  if (!rental) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Rental not found");
  }

  const car = await Car.findById(payload.car || rental.car);
  if (!car) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Car not found");
  }

  const nextRentDate = payload.rentDate || rental.rentDate;
  const nextReturnDate = payload.returnDate || rental.returnDate;
  rental.totalPrice = calculateRentalPrice(car.dailyPrice, nextRentDate, nextReturnDate);

  Object.assign(rental, payload);
  await rental.save();

  const shouldRent = ["Pending", "Active"].includes(rental.status);
  car.status = shouldRent ? "Rented" : "Available";
  await car.save();

  return getRentalById(id);
}

async function removeRental(id) {
  const rental = await Rental.findById(id);
  if (!rental) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Rental not found");
  }

  const car = await Car.findById(rental.car);
  if (car) {
    car.status = "Available";
    await car.save();
  }

  await rental.deleteOne();
}

module.exports = {
  listRentals,
  getRentalById,
  createRental,
  updateRental,
  removeRental
};
