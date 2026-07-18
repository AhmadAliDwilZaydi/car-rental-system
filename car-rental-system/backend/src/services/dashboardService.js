const Car = require("../models/Car");
const Customer = require("../models/Customer");
const Rental = require("../models/Rental");

async function getDashboardData() {
  const [
    totalCars,
    availableCars,
    rentedCars,
    totalCustomers,
    totalRentals,
    activeRentals,
    latestRentals
  ] = await Promise.all([
    Car.countDocuments(),
    Car.countDocuments({ status: "Available" }),
    Car.countDocuments({ status: "Rented" }),
    Customer.countDocuments(),
    Rental.countDocuments(),
    Rental.countDocuments({ status: "Active" }),
    Rental.find().sort({ createdAt: -1 }).limit(5).populate("customer").populate("car")
  ]);

  return {
    stats: {
      totalCars,
      availableCars,
      rentedCars,
      totalCustomers,
      totalRentals,
      activeRentals
    },
    latestRentals
  };
}

module.exports = {
  getDashboardData
};
