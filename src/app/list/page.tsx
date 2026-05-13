"use client";

import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { maskPlate } from "@/lib/plate";
import { ParkingRecord } from "@/types/parking";
import Link from "next/link";

export default function ListPage() {
  const [records, setRecords] = useState<ParkingRecord[]>([]);
  const [filter, setFilter] = useState("Tümü");

  useEffect(() => {
    const q = query(collection(db, "parkingRecords"), orderBy("block", "asc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data: ParkingRecord[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as ParkingRecord),
      }));

      setRecords(data);
    });

    return () => unsubscribe();
  }, []);

  const filteredRecords = useMemo(() => {
    if (filter === "Tümü") return records;
    return records.filter((r) => r.block === filter);
  }, [records, filter]);

  const totalApartments = 48;
  const totalVehicles = records.reduce((sum, r) => sum + r.plates.length, 0);
  const extraVehicles = Math.max(totalVehicles - totalApartments, 0);
  const apartmentsWithMoreThanOne = records.filter(
    (r) => r.plates.length > 1
  ).length;

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="text-sm text-blue-600">
          ← Ana sayfa
        </Link>

        <h1 className="mt-4 text-3xl font-bold text-slate-900">
          Araç Listesi
        </h1>

        <p className="mt-2 text-slate-600">
          Plakalar gizlenmiş olarak gösterilmektedir.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-4">
          <Stat title="Toplam Daire" value={totalApartments} />
          <Stat title="Kayıtlı Daire" value={records.length} />
          <Stat title="Toplam Araç" value={totalVehicles} />
          <Stat title="Fazla Araç" value={extraVehicles} />
        </div>

        <div className="mt-6 rounded-2xl bg-white p-4 shadow">
          <label className="text-sm font-medium">Blok Filtresi</label>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="mt-2 w-full rounded-xl border p-3 sm:w-64"
          >
            <option>Tümü</option>
            <option>A Blok</option>
            <option>B Blok</option>
            <option>C Blok</option>
            <option>D Blok</option>
          </select>
        </div>

        <div className="mt-6 grid gap-4">
          {filteredRecords.map((record) => (
            <div
              key={record.id}
              className={`rounded-2xl bg-white p-5 shadow ${
                record.plates.length > 1 ? "border-l-4 border-orange-500" : ""
              }`}
            >
              <div className="flex flex-col justify-between gap-2 sm:flex-row">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {record.site} - {record.block} - Daire {record.apartment}
                  </h2>

                  <p className="text-sm text-slate-500">
                    Araç sayısı: {record.plates.length}
                  </p>
                </div>

                {record.plates.length > 1 && (
                  <span className="rounded-full bg-orange-100 px-3 py-1 text-sm font-medium text-orange-700">
                    1’den fazla araç
                  </span>
                )}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {record.plates.length === 0 ? (
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-sm">
                    Araç yok
                  </span>
                ) : (
                  record.plates.map((plate, index) => (
                    <span
                      key={index}
                      className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-800"
                    >
                      {maskPlate(plate)}
                    </span>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-2xl bg-orange-50 p-4 text-orange-900">
          1’den fazla araç kaydı olan daire sayısı:{" "}
          <strong>{apartmentsWithMoreThanOne}</strong>
        </div>
      </div>
    </main>
  );
}

function Stat({ title, value }: { title: string; value: number }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow">
      <p className="text-sm text-slate-500">{title}</p>
      <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
    </div>
  );
}