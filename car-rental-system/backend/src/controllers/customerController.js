const { StatusCodes } = require("http-status-codes");
const asyncHandler = require("../utils/asyncHandler");
const customerService = require("../services/customerService");

const listCustomers = asyncHandler(async (req, res) => {
  const data = await customerService.listCustomers(req.query);
  res.status(StatusCodes.OK).json(data);
});

const getCustomer = asyncHandler(async (req, res) => {
  const data = await customerService.getCustomerById(req.params.id);
  res.status(StatusCodes.OK).json(data);
});

const createCustomer = asyncHandler(async (req, res) => {
  const data = await customerService.createCustomer(req.body);
  res.status(StatusCodes.CREATED).json(data);
});

const updateCustomer = asyncHandler(async (req, res) => {
  const data = await customerService.updateCustomer(req.params.id, req.body);
  res.status(StatusCodes.OK).json(data);
});

const removeCustomer = asyncHandler(async (req, res) => {
  await customerService.removeCustomer(req.params.id);
  res.status(StatusCodes.OK).json({ message: "Customer deleted" });
});

module.exports = {
  listCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  removeCustomer
};
