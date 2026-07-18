"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import toast from "react-hot-toast";

export default function EditCarPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [form, setForm] = useState<any>(null);
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const onImageChange = (file: File | null) => {
    setImage(file);
    setPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return file ? URL.createObjectURL(file) : null;
    });
  };

  useEffect(() => {
    const load = async () => {
      const { data } = await api.get(`/cars/${id}`);
      setForm(data);
    };
    load();
  }, [id]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;

    try {
      const body = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (["_id", "createdAt", "updatedAt", "imageUrl", "imageObjectName"].includes(k)) return;
        body.append(k, String(v ?? ""));
      });
      if (image) body.append("image", image);

      await api.put(`/cars/${id}`, body, { headers: { "Content-Type": "multipart/form-data" } });
      toast.success("Mobil diperbarui");
      router.push("/cars");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Gagal memperbarui mobil");
    }
  };

  if (!form) {
    return <div className="card">Loading...</div>;
  }

  return (
    <form onSubmit={submit} className="card space-y-4">
      <h2 className="text-lg font-bold">Edit Car</h2>
      <div className="grid gap-3 md:grid-cols-2">
        {[
          ["brand", "Brand"],
          ["model", "Model"],
          ["year", "Year"],
          ["fuelType", "Fuel Type"],
          ["seats", "Seats"],
          ["color", "Color"],
          ["licensePlate", "License Plate"],
          ["dailyPrice", "Daily Price"]
        ].map(([key, label]) => (
          <input
            key={key}
            className="rounded-xl border border-slate-300 px-3 py-2"
            placeholder={label}
            value={form[key] ?? ""}
            onChange={(e) => setForm((prev: any) => ({ ...prev, [key]: e.target.value }))}
          />
        ))}
      </div>
      <select className="rounded-xl border border-slate-300 px-3 py-2" value={form.status || "Available"} onChange={(e) => setForm((prev: any) => ({ ...prev, status: e.target.value }))}>
        <option value="Available">Available</option>
        <option value="Rented">Rented</option>
        <option value="Maintenance">Maintenance</option>
      </select>
      <textarea className="w-full rounded-xl border border-slate-300 px-3 py-2" rows={4} value={form.description || ""} onChange={(e) => setForm((prev: any) => ({ ...prev, description: e.target.value }))} />
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-slate-700">Foto Mobil</label>
        {preview || form.imageUrl ? (
          <img src={preview || form.imageUrl} alt="Preview" className="h-40 w-64 rounded-xl border border-slate-200 object-cover" />
        ) : (
          <div className="flex h-40 w-64 items-center justify-center rounded-xl border-2 border-dashed border-slate-300 text-sm text-slate-400">Belum ada gambar</div>
        )}
        <input type="file" accept="image/*" onChange={(e) => onImageChange(e.target.files?.[0] || null)} className="text-sm" />
        <p className="text-xs text-slate-500">Pilih file baru untuk mengganti gambar. Format JPG/PNG, maksimal 5 MB.</p>
      </div>
      <button className="rounded-xl bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700">Update</button>
    </form>
  );
}
