"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Car, Customer, Rental } from "@/types";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { rentalSchema } from "@/lib/schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import toast from "react-hot-toast";
import Link from "next/link";

type RentalForm = z.infer<typeof rentalSchema>;

type RentalListResponse = { items: Rental[] };
type CustomerListResponse = { items: Customer[] };
type CarListResponse = { items: Car[] };

export default function RentalsPage() {
  const queryClient = useQueryClient();

  const { data: rentals } = useQuery({
    queryKey: ["rentals"],
    queryFn: async () => (await api.get<RentalListResponse>("/rentals", { params: { limit: 20 } })).data
  });

  const { data: customers } = useQuery({
    queryKey: ["customers-for-rental"],
    queryFn: async () => (await api.get<CustomerListResponse>("/customers", { params: { limit: 100 } })).data
  });

  const { data: cars } = useQuery({
    queryKey: ["cars-for-rental"],
    queryFn: async () => (await api.get<CarListResponse>("/cars", { params: { limit: 100, status: "Available" } })).data
  });

  const { register, handleSubmit, watch, reset } = useForm<RentalForm>({
    resolver: zodResolver(rentalSchema),
    defaultValues: {
      customer: "",
      car: "",
      rentDate: "",
      returnDate: "",
      status: "Pending",
      notes: ""
    }
  });

  const selectedCar = cars?.items.find((item) => item._id === watch("car"));
  const totalPrice = useMemo(() => {
    if (!selectedCar || !watch("rentDate") || !watch("returnDate")) return 0;
    const start = new Date(watch("rentDate")).getTime();
    const end = new Date(watch("returnDate")).getTime();
    const days = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
    return days * Number(selectedCar.dailyPrice);
  }, [selectedCar, watch]);

  const createMutation = useMutation({
    mutationFn: async (payload: RentalForm) => api.post("/rentals", payload),
    onSuccess: () => {
      toast.success("Rental dibuat");
      reset();
      queryClient.invalidateQueries({ queryKey: ["rentals"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: () => toast.error("Gagal membuat rental")
  });

  return (
    <div className="space-y-4">
      <form className="card grid gap-3 md:grid-cols-3" onSubmit={handleSubmit((v) => createMutation.mutate(v))}>
        <select className="rounded-xl border border-slate-300 px-3 py-2" {...register("customer")}>
          <option value="">Select Customer</option>
          {customers?.items.map((c) => (
            <option value={c._id} key={c._id}>{c.fullName}</option>
          ))}
        </select>

        <select className="rounded-xl border border-slate-300 px-3 py-2" {...register("car")}>
          <option value="">Select Car</option>
          {cars?.items.map((c) => (
            <option value={c._id} key={c._id}>{c.brand} {c.model}</option>
          ))}
        </select>

        <select className="rounded-xl border border-slate-300 px-3 py-2" {...register("status")}>
          <option value="Pending">Pending</option>
          <option value="Active">Active</option>
          <option value="Returned">Returned</option>
          <option value="Cancelled">Cancelled</option>
        </select>

        <input type="date" className="rounded-xl border border-slate-300 px-3 py-2" {...register("rentDate")} />
        <input type="date" className="rounded-xl border border-slate-300 px-3 py-2" {...register("returnDate")} />
        <input className="rounded-xl border border-slate-300 px-3 py-2" value={`Total: Rp ${Number(totalPrice).toLocaleString()}`} readOnly />
        <textarea className="md:col-span-3 rounded-xl border border-slate-300 px-3 py-2" rows={2} placeholder="Notes" {...register("notes")} />

        <button className="md:col-span-3 rounded-xl bg-blue-600 px-3 py-2 font-semibold text-white hover:bg-blue-700">Create Rental</button>
      </form>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-slate-500">
              <th className="pb-2">Customer</th>
              <th className="pb-2">Car</th>
              <th className="pb-2">Dates</th>
              <th className="pb-2">Status</th>
              <th className="pb-2">Total</th>
              <th className="pb-2">Detail</th>
            </tr>
          </thead>
          <tbody>
            {rentals?.items.map((rental) => (
              <tr key={rental._id} className="border-b border-slate-100">
                <td className="py-2">{rental.customer?.fullName}</td>
                <td className="py-2">{rental.car?.brand} {rental.car?.model}</td>
                <td className="py-2">{new Date(rental.rentDate).toLocaleDateString()} - {new Date(rental.returnDate).toLocaleDateString()}</td>
                <td className="py-2">{rental.status}</td>
                <td className="py-2">Rp {Number(rental.totalPrice).toLocaleString()}</td>
                <td className="py-2"><Link className="text-blue-600 underline" href={`/rentals/${rental._id}`}>View</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
