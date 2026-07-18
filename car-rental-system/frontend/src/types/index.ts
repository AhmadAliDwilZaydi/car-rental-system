export type ApiMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type CarStatus = "Available" | "Rented" | "Maintenance";

export type Car = {
  _id: string;
  brand: string;
  model: string;
  year: number;
  transmission: "Manual" | "Automatic";
  fuelType: string;
  seats: number;
  color: string;
  licensePlate: string;
  dailyPrice: number;
  status: CarStatus;
  description?: string;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
};

export type Customer = {
  _id: string;
  fullName: string;
  phone: string;
  email: string;
  address: string;
  identityNumber: string;
  createdAt: string;
};

export type RentalStatus = "Pending" | "Active" | "Returned" | "Cancelled";

export type Rental = {
  _id: string;
  customer: Customer;
  car: Car;
  rentDate: string;
  returnDate: string;
  totalPrice: number;
  status: RentalStatus;
  notes?: string;
};

export type DashboardResponse = {
  stats: {
    totalCars: number;
    availableCars: number;
    rentedCars: number;
    totalCustomers: number;
    totalRentals: number;
    activeRentals: number;
  };
  latestRentals: Rental[];
};
