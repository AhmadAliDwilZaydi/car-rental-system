const { StatusCodes } = require("http-status-codes");
const Customer = require("../models/Customer");
const ApiError = require("../utils/apiError");

async function listCustomers(query) {
  const { search = "", page = 1, limit = 10 } = query;

  const filter = search
    ? {
        $or: [
          { fullName: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
          { phone: { $regex: search, $options: "i" } }
        ]
      }
    : {};

  const skip = (Number(page) - 1) * Number(limit);

  const [items, total] = await Promise.all([
    Customer.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Customer.countDocuments(filter)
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

async function getCustomerById(id) {
  const customer = await Customer.findById(id);
  if (!customer) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Customer not found");
  }
  return customer;
}

async function createCustomer(payload) {
  return Customer.create(payload);
}

async function updateCustomer(id, payload) {
  const customer = await getCustomerById(id);
  Object.assign(customer, payload);
  await customer.save();
  return customer;
}

async function removeCustomer(id) {
  const customer = await getCustomerById(id);
  await customer.deleteOne();
}

module.exports = {
  listCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  removeCustomer
};
