"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { DashboardResponse } from "@/types";
import StatCard from "@/components/stat-card";
import { CarFront, CircleUser, HandCoins, ReceiptText, ShoppingBag } from "lucide-react";
import SimpleChart from "@/components/simple-chart";

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => (await api.get<DashboardResponse>("/dashboard")).data
  });

  if (isLoading) {
    return <div className="card">Loading dashboard...</div>;
  }

  const stats = data?.stats;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard title="Total Mobil" value={stats?.totalCars || 0} icon={<CarFront className="h-4 w-4" />} />
        <StatCard title="Mobil Tersedia" value={stats?.availableCars || 0} icon={<ShoppingBag className="h-4 w-4" />} />
        <StatCard title="Mobil Disewa" value={stats?.rentedCars || 0} icon={<HandCoins className="h-4 w-4" />} />
        <StatCard title="Customer" value={stats?.totalCustomers || 0} icon={<CircleUser className="h-4 w-4" />} />
        <StatCard title="Rental Aktif" value={stats?.activeRentals || 0} icon={<ReceiptText className="h-4 w-4" />} />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <SimpleChart
          title="Grafik Jumlah Penyewaan"
          points={[
            { label: "Total Rental", value: stats?.totalRentals || 0 },
            { label: "Rental Aktif", value: stats?.activeRentals || 0 },
            { label: "Mobil Disewa", value: stats?.rentedCars || 0 }
          ]}
        />

        <section className="card">
          <h3 className="mb-3 text-sm font-semibold text-slate-700">Quick Action</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <a href="/cars/add" className="rounded-xl bg-blue-600 px-3 py-2 text-center text-sm font-semibold text-white hover:bg-blue-700">Tambah Mobil</a>
            <a href="/rentals" className="rounded-xl bg-cyan-600 px-3 py-2 text-center text-sm font-semibold text-white hover:bg-cyan-700">Buat Rental</a>
          </div>
        </section>
      </div>

      <section className="card overflow-x-auto">
        <h3 className="mb-3 text-sm font-semibold text-slate-700">Rental Terbaru</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-slate-500">
              <th className="pb-2">Customer</th>
              <th className="pb-2">Mobil</th>
              <th className="pb-2">Status</th>
              <th className="pb-2">Total</th>
            </tr>
          </thead>
          <tbody>
            {data?.latestRentals?.map((rental) => (
              <tr key={rental._id} className="border-b border-slate-100">
                <td className="py-2">{rental.customer?.fullName}</td>
                <td className="py-2">{rental.car?.brand} {rental.car?.model}</td>
                <td className="py-2">{rental.status}</td>
                <td className="py-2">Rp {Number(rental.totalPrice).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
