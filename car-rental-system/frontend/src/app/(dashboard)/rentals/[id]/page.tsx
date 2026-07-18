"use client";

import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Rental } from "@/types";
import toast from "react-hot-toast";

export default function RentalDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["rental", id],
    queryFn: async () => (await api.get<Rental>(`/rentals/${id}`)).data
  });

  const updateStatus = useMutation({
    mutationFn: async (status: string) => api.put(`/rentals/${id}`, { status }),
    onSuccess: () => {
      toast.success("Status diperbarui");
      queryClient.invalidateQueries({ queryKey: ["rental", id] });
      queryClient.invalidateQueries({ queryKey: ["rentals"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: () => toast.error("Gagal update status")
  });

  if (isLoading || !data) {
    return <div className="card">Loading...</div>;
  }

  return (
    <div className="card space-y-4">
      <h2 className="text-lg font-bold">Rental Detail</h2>
      <div className="grid gap-2 text-sm sm:grid-cols-2">
        <p><span className="font-semibold">Customer:</span> {data.customer?.fullName}</p>
        <p><span className="font-semibold">Car:</span> {data.car?.brand} {data.car?.model}</p>
        <p><span className="font-semibold">Rent Date:</span> {new Date(data.rentDate).toLocaleDateString()}</p>
        <p><span className="font-semibold">Return Date:</span> {new Date(data.returnDate).toLocaleDateString()}</p>
        <p><span className="font-semibold">Total:</span> Rp {Number(data.totalPrice).toLocaleString()}</p>
        <p><span className="font-semibold">Status:</span> {data.status}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(["Pending", "Active", "Returned", "Cancelled"] as const).map((status) => (
          <button
            key={status}
            onClick={() => updateStatus.mutate(status)}
            className="rounded-lg border border-slate-300 px-3 py-1 text-sm hover:bg-slate-100"
          >
            Set {status}
          </button>
        ))}
      </div>
    </div>
  );
}
