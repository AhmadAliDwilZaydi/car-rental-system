const { StatusCodes } = require("http-status-codes");
const asyncHandler = require("../utils/asyncHandler");
const rentalService = require("../services/rentalService");

const listRentals = asyncHandler(async (req, res) => {
  const data = await rentalService.listRentals(req.query);
  res.status(StatusCodes.OK).json(data);
});

const getRental = asyncHandler(async (req, res) => {
  const data = await rentalService.getRentalById(req.params.id);
  res.status(StatusCodes.OK).json(data);
});

const createRental = asyncHandler(async (req, res) => {
  const data = await rentalService.createRental(req.body);
  res.status(StatusCodes.CREATED).json(data);
});

const updateRental = asyncHandler(async (req, res) => {
  const data = await rentalService.updateRental(req.params.id, req.body);
  res.status(StatusCodes.OK).json(data);
});

const removeRental = asyncHandler(async (req, res) => {
  await rentalService.removeRental(req.params.id);
  res.status(StatusCodes.OK).json({ message: "Rental deleted" });
});

module.exports = {
  listRentals,
  getRental,
  createRental,
  updateRental,
  removeRental
};
