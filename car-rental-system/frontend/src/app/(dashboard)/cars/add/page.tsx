"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { carSchema } from "@/lib/schemas";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useState } from "react";

type CarForm = z.infer<typeof carSchema>;

const defaults: CarForm = {
  brand: "",
  model: "",
  year: new Date().getFullYear(),
  transmission: "Automatic",
  fuelType: "",
  seats: 4,
  color: "",
  licensePlate: "",
  dailyPrice: 100000,
  status: "Available",
  description: ""
};

export default function AddCarPage() {
  const router = useRouter();
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const onImageChange = (file: File | null) => {
    setImage(file);
    setPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return file ? URL.createObjectURL(file) : null;
    });
  };
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<CarForm>({
    resolver: zodResolver(carSchema),
    defaultValues: defaults
  });

  const onSubmit = async (values: CarForm) => {
    try {
      const form = new FormData();
      Object.entries(values).forEach(([key, value]) => form.append(key, String(value ?? "")));
      if (image) {
        form.append("image", image);
      }

      await api.post("/cars", form, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      toast.success("Mobil berhasil ditambahkan");
      router.push("/cars");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Gagal menambahkan mobil");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4">
      <h2 className="text-lg font-bold">Add Car</h2>
      <div className="grid gap-3 md:grid-cols-2">
        <input className="rounded-xl border border-slate-300 px-3 py-2" placeholder="Brand" {...register("brand")} />
        <input className="rounded-xl border border-slate-300 px-3 py-2" placeholder="Model" {...register("model")} />
        <input type="number" className="rounded-xl border border-slate-300 px-3 py-2" placeholder="Year" {...register("year", { valueAsNumber: true })} />
        <select className="rounded-xl border border-slate-300 px-3 py-2" {...register("transmission")}>
          <option value="Manual">Manual</option>
          <option value="Automatic">Automatic</option>
        </select>
        <input className="rounded-xl border border-slate-300 px-3 py-2" placeholder="Fuel Type" {...register("fuelType")} />
        <input type="number" className="rounded-xl border border-slate-300 px-3 py-2" placeholder="Seats" {...register("seats", { valueAsNumber: true })} />
        <input className="rounded-xl border border-slate-300 px-3 py-2" placeholder="Color" {...register("color")} />
        <input className="rounded-xl border border-slate-300 px-3 py-2" placeholder="License Plate" {...register("licensePlate")} />
        <input type="number" className="rounded-xl border border-slate-300 px-3 py-2" placeholder="Daily Price" {...register("dailyPrice", { valueAsNumber: true })} />
        <select className="rounded-xl border border-slate-300 px-3 py-2" {...register("status")}>
          <option value="Available">Available</option>
          <option value="Rented">Rented</option>
          <option value="Maintenance">Maintenance</option>
        </select>
      </div>
      <textarea className="w-full rounded-xl border border-slate-300 px-3 py-2" rows={4} placeholder="Description" {...register("description")} />
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-slate-700">Foto Mobil</label>
        {preview ? (
          <img src={preview} alt="Preview" className="h-40 w-64 rounded-xl border border-slate-200 object-cover" />
        ) : (
          <div className="flex h-40 w-64 items-center justify-center rounded-xl border-2 border-dashed border-slate-300 text-sm text-slate-400">Belum ada gambar</div>
        )}
        <input type="file" accept="image/*" onChange={(e) => onImageChange(e.target.files?.[0] || null)} className="text-sm" />
        <p className="text-xs text-slate-500">Format JPG/PNG, maksimal 5 MB.</p>
      </div>
      {Object.keys(errors).length > 0 && <p className="text-sm text-red-500">Lengkapi semua data wajib.</p>}
      <button disabled={isSubmitting} className="rounded-xl bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{isSubmitting ? "Saving..." : "Save"}</button>
    </form>
  );
}
