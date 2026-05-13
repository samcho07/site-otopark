"use client";

import { useEffect, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { maskPlate } from "@/lib/plate";
import { ParkingRecord } from "@/types/parking";
import Link from "next/link";

const ADMIN_PASSWORD = "123456";

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
    const [records, setRecords] = useState<ParkingRecord[]>([]);
    const [apartments, setApartments] = useState<any[]>([]);

useEffect(() => {
  if (!isAdmin) return;

  const parkingQuery = query(
    collection(db, "parkingRecords"),
    orderBy("block", "asc")
  );

  const unsubscribeParking = onSnapshot(parkingQuery, (snapshot) => {
    const data: ParkingRecord[] = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...(doc.data() as ParkingRecord),
    }));

    setRecords(data);
  });

  const apartmentQuery = query(
    collection(db, "apartments"),
    orderBy("block", "asc")
  );

  const unsubscribeApartments = onSnapshot(
    apartmentQuery,
    (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setApartments(data);
    }
  );

  return () => {
    unsubscribeParking();
    unsubscribeApartments();
  };
}, [isAdmin]);

  const login = () => {
    if (password === ADMIN_PASSWORD) {
      setIsAdmin(true);
    } else {
      alert("Şifre hatalı");
    }
  };

  const removeRecord = async (id?: string) => {
    if (!id) return;

    const confirmed = confirm("Bu kaydı silmek istediğinize emin misiniz?");

    if (!confirmed) return;

    await deleteDoc(doc(db, "parkingRecords", id));
  };
    
    const generateCode = (block: string, apartment: number) => {
  const blockLetter = block.charAt(0);
  const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${blockLetter}${apartment}-${randomPart}`;
};

const createApartmentCodes = async () => {
  const confirmed = confirm(
    "A, B ve C blok için 48 daire kodu oluşturulacak. Devam edilsin mi?"
  );

  if (!confirmed) return;

  const blocks = ["A Blok", "B Blok", "C Blok"];

  for (const block of blocks) {
    for (let apartment = 1; apartment <= 16; apartment++) {
      const documentId = `${block.charAt(0)}-${apartment}`;

      await setDoc(doc(db, "apartments", documentId), {
        site: "Can Konakları Sitesi",
        block,
        apartment: String(apartment),
        code: generateCode(block, apartment),
        createdAt: serverTimestamp(),
      });
    }
  }

  alert("Daire kodları oluşturuldu.");
};

  if (!isAdmin) {
    return (
      <main className="min-h-screen bg-slate-100 px-4 py-10">
        <div className="mx-auto max-w-md rounded-3xl bg-white p-6 shadow">
          <Link href="/" className="text-sm text-blue-600">
            ← Ana sayfa
          </Link>

          <h1 className="mt-4 text-2xl font-bold">Admin Girişi</h1>

          <input
            type="password"
            placeholder="Admin şifresi"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-6 w-full rounded-xl border p-3"
          />

          <button
            onClick={login}
            className="mt-4 w-full rounded-xl bg-slate-900 px-4 py-3 font-semibold text-white"
          >
            Giriş Yap
          </button>
        </div>
      </main>
    );
  }

  const totalVehicles = records.reduce((sum, r) => sum + r.plates.length, 0);
  const extraVehicles = Math.max(totalVehicles - 48, 0);

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <Link href="/" className="text-sm text-blue-600">
          ← Ana sayfa
        </Link>

        <h1 className="mt-4 text-3xl font-bold">Admin Panel</h1>

            <button
            onClick={createApartmentCodes}
            className="mt-4 rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white"
            >
            48 Daire İçin Kod Oluştur
            </button>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <Stat title="Kayıtlı Daire" value={records.length} />
          <Stat title="Toplam Araç" value={totalVehicles} />
          <Stat title="Fazla Araç" value={extraVehicles} />
              </div>
              
        <div className="mt-8 overflow-x-auto rounded-2xl bg-white shadow">
            <div className="border-b p-4">
                <h2 className="text-xl font-bold">Daire Kodları</h2>
                <p className="text-sm text-slate-500">
                Bu kodlar ilgili daire sakinleriyle paylaşılmalıdır.
                </p>
            </div>

            <table className="w-full text-left text-sm">
                <thead className="bg-slate-900 text-white">
                <tr>
                    <th className="p-3">Blok</th>
                    <th className="p-3">Daire</th>
                    <th className="p-3">Kod</th>
                </tr>
                </thead>

                <tbody>
                {apartments.map((apartment) => (
                    <tr key={apartment.id} className="border-b">
                    <td className="p-3">{apartment.block}</td>
                    <td className="p-3">{apartment.apartment}</td>
                    <td className="p-3 font-mono font-semibold">{apartment.code}</td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>

        <div className="mt-6 overflow-x-auto rounded-2xl bg-white shadow">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-900 text-white">
              <tr>
                <th className="p-3">Site</th>
                <th className="p-3">Blok</th>
                <th className="p-3">Daire</th>
                <th className="p-3">Araç Sayısı</th>
                <th className="p-3">Plakalar</th>
                <th className="p-3">İşlem</th>
              </tr>
            </thead>

            <tbody>
              {records.map((record) => (
                <tr key={record.id} className="border-b">
                  <td className="p-3">{record.site}</td>
                  <td className="p-3">{record.block}</td>
                  <td className="p-3">{record.apartment}</td>
                  <td className="p-3">{record.plates.length}</td>
                  <td className="p-3">
                    {record.plates.map(maskPlate).join(", ")}
                  </td>
                  <td className="p-3">
                    <button
                      onClick={() => removeRecord(record.id)}
                      className="rounded-lg bg-red-100 px-3 py-1 text-red-700"
                    >
                      Sil
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}

function Stat({ title, value }: { title: string; value: number }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow">
      <p className="text-sm text-slate-500">{title}</p>
      <p className="mt-2 text-2xl font-bold">{value}</p>
    </div>
  );
}