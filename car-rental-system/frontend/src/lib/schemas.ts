import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

export const carSchema = z.object({
  brand: z.string().min(1),
  model: z.string().min(1),
  year: z.number().min(1900),
  transmission: z.enum(["Manual", "Automatic"]),
  fuelType: z.string().min(1),
  seats: z.number().min(1),
  color: z.string().min(1),
  licensePlate: z.string().min(1),
  dailyPrice: z.number().min(1),
  status: z.enum(["Available", "Rented", "Maintenance"]),
  description: z.string().optional()
});

export const customerSchema = z.object({
  fullName: z.string().min(1),
  phone: z.string().min(8),
  email: z.string().email(),
  address: z.string().min(1),
  identityNumber: z.string().min(1)
});

export const rentalSchema = z.object({
  customer: z.string().min(1),
  car: z.string().min(1),
  rentDate: z.string().min(1),
  returnDate: z.string().min(1),
  status: z.enum(["Pending", "Active", "Returned", "Cancelled"]),
  notes: z.string().optional()
});
