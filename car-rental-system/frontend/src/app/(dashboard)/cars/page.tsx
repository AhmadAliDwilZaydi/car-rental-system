"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Car } from "@/types";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";

type CarListResponse = {
  items: Car[];
  meta: { page: number; totalPages: number; total: number };
};

export default function CarsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["cars", search, status, page],
    queryFn: async () =>
      (
        await api.get<CarListResponse>("/cars", {
          params: { search, status, page, limit: 8 }
        })
      ).data
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => api.delete(`/cars/${id}`),
    onSuccess: () => {
      toast.success("Mobil dihapus");
      queryClient.invalidateQueries({ queryKey: ["cars"] });
    },
    onError: () => toast.error("Gagal menghapus")
  });

  const onDelete = (id: string) => {
    if (confirm("Hapus mobil ini?")) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="space-y-4">
      <div className="card flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 gap-2">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search brand/model/plate" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm">
            <option value="">All Status</option>
            <option value="Available">Available</option>
            <option value="Rented">Rented</option>
            <option value="Maintenance">Maintenance</option>
          </select>
        </div>
        <Link href="/cars/add" className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Add Car</Link>
      </div>

      {isLoading ? (
        <div className="card">Loading...</div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {data?.items.map((car) => (
              <article key={car._id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <img
                  src={car.imageUrl || "https://placehold.co/600x400/e2e8f0/64748b?text=No+Image"}
                  alt={`${car.brand} ${car.model}`}
                  className="h-40 w-full object-cover"
                />
                <div className="p-4">
                  <h3 className="font-semibold">{car.brand} {car.model}</h3>
                  <p className="text-xs text-slate-500">{car.licensePlate} • {car.year}</p>
                  <p className="mt-2 text-sm font-semibold text-blue-700">Rp {Number(car.dailyPrice).toLocaleString()} / day</p>
                  <p className="mt-1 text-xs text-slate-600">Status: {car.status}</p>
                  <div className="mt-3 flex gap-2">
                    <Link href={`/cars/${car._id}/edit`} className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold">Edit</Link>
                    <button onClick={() => onDelete(car._id)} className="rounded-lg bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">Delete</button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="card flex items-center justify-between text-sm">
            <p>Total: {data?.meta.total || 0}</p>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-slate-300 px-3 py-1 disabled:opacity-50">Prev</button>
              <span>Page {page}</span>
              <button disabled={page >= (data?.meta.totalPages || 1)} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-slate-300 px-3 py-1 disabled:opacity-50">Next</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
