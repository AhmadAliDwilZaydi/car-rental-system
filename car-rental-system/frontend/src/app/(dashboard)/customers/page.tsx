"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Customer } from "@/types";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { customerSchema } from "@/lib/schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { useState } from "react";

type CustomerForm = z.infer<typeof customerSchema>;
type CustomerListResponse = { items: Customer[]; meta: { total: number; totalPages: number } };

export default function CustomersPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["customers", search, page],
    queryFn: async () => (await api.get<CustomerListResponse>("/customers", { params: { search, page, limit: 8 } })).data
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CustomerForm>({ resolver: zodResolver(customerSchema) });

  const createMutation = useMutation({
    mutationFn: async (payload: CustomerForm) => api.post("/customers", payload),
    onSuccess: () => {
      toast.success("Customer ditambahkan");
      reset();
      queryClient.invalidateQueries({ queryKey: ["customers"] });
    },
    onError: () => toast.error("Gagal menambahkan customer")
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => api.delete(`/customers/${id}`),
    onSuccess: () => {
      toast.success("Customer dihapus");
      queryClient.invalidateQueries({ queryKey: ["customers"] });
    },
    onError: () => toast.error("Gagal menghapus customer")
  });

  return (
    <div className="space-y-4">
      <form className="card grid gap-3 md:grid-cols-5" onSubmit={handleSubmit((v) => createMutation.mutate(v))}>
        <input className="rounded-xl border border-slate-300 px-3 py-2" placeholder="Full Name" {...register("fullName")} />
        <input className="rounded-xl border border-slate-300 px-3 py-2" placeholder="Phone" {...register("phone")} />
        <input className="rounded-xl border border-slate-300 px-3 py-2" placeholder="Email" {...register("email")} />
        <input className="rounded-xl border border-slate-300 px-3 py-2" placeholder="Identity Number" {...register("identityNumber")} />
        <button className="rounded-xl bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700">Add Customer</button>
        <textarea className="md:col-span-5 rounded-xl border border-slate-300 px-3 py-2" rows={2} placeholder="Address" {...register("address")} />
        {Object.keys(errors).length > 0 && <p className="text-sm text-red-500">Data customer belum lengkap.</p>}
      </form>

      <div className="card flex gap-2">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search customer" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
      </div>

      {isLoading ? (
        <div className="card">Loading...</div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="pb-2">Name</th>
                <th className="pb-2">Phone</th>
                <th className="pb-2">Email</th>
                <th className="pb-2">Identity</th>
                <th className="pb-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {data?.items.map((c) => (
                <tr key={c._id} className="border-b border-slate-100">
                  <td className="py-2">{c.fullName}</td>
                  <td className="py-2">{c.phone}</td>
                  <td className="py-2">{c.email}</td>
                  <td className="py-2">{c.identityNumber}</td>
                  <td className="py-2">
                    <button onClick={() => deleteMutation.mutate(c._id)} className="rounded-lg bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-3 flex items-center justify-between text-sm">
            <p>Total: {data?.meta.total || 0}</p>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-slate-300 px-3 py-1 disabled:opacity-50">Prev</button>
              <button disabled={page >= (data?.meta.totalPages || 1)} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-slate-300 px-3 py-1 disabled:opacity-50">Next</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
