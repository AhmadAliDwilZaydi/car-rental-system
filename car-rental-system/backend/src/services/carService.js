const { StatusCodes } = require("http-status-codes");
const Car = require("../models/Car");
const ApiError = require("../utils/apiError");
const { uploadImage, deleteImage } = require("./fileService");

async function listCars(query) {
  const { search = "", status = "", page = 1, limit = 10 } = query;

  const filter = {
    ...(status ? { status } : {}),
    ...(search
      ? {
          $or: [
            { brand: { $regex: search, $options: "i" } },
            { model: { $regex: search, $options: "i" } },
            { licensePlate: { $regex: search, $options: "i" } }
          ]
        }
      : {})
  };

  const skip = (Number(page) - 1) * Number(limit);

  const [items, total] = await Promise.all([
    Car.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Car.countDocuments(filter)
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

async function getCarById(id) {
  const car = await Car.findById(id);
  if (!car) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Car not found");
  }
  return car;
}

async function createCar(payload, file) {
  const data = { ...payload };

  if (file) {
    const uploaded = await uploadImage(file.buffer, file.originalname, file.mimetype);
    data.imageUrl = uploaded.url;
    data.imageObjectName = uploaded.objectName;
  }

  return Car.create(data);
}

async function updateCar(id, payload, file) {
  const car = await getCarById(id);

  if (file) {
    await deleteImage(car.imageObjectName);
    const uploaded = await uploadImage(file.buffer, file.originalname, file.mimetype);
    car.imageUrl = uploaded.url;
    car.imageObjectName = uploaded.objectName;
  }

  Object.assign(car, payload);
  await car.save();

  return car;
}

async function removeCar(id) {
  const car = await getCarById(id);
  await deleteImage(car.imageObjectName);
  await car.deleteOne();
}

async function uploadCarImage(id, file) {
  if (!file) {
    throw new ApiError(StatusCodes.BAD_REQUEST, "Image file is required");
  }

  const car = await getCarById(id);

  // Replace: hapus image lama bila ada, lalu upload yang baru
  await deleteImage(car.imageObjectName);
  const uploaded = await uploadImage(file.buffer, file.originalname, file.mimetype);

  car.imageUrl = uploaded.url;
  car.imageObjectName = uploaded.objectName;
  await car.save();

  return car;
}

async function removeCarImage(id) {
  const car = await getCarById(id);

  await deleteImage(car.imageObjectName);
  car.imageUrl = "";
  car.imageObjectName = "";
  await car.save();

  return car;
}

module.exports = {
  listCars,
  getCarById,
  createCar,
  updateCar,
  removeCar,
  uploadCarImage,
  removeCarImage
};
