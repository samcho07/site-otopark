"use client";

import { useState } from "react";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { isValidTurkishPlate, normalizePlate } from "@/lib/plate";
import Link from "next/link";

export default function RegisterPage() {
  const site = "Can Konakları Sitesi";
    const [block, setBlock] = useState("A Blok");
    const [apartment, setApartment] = useState("");
    const [apartmentCode, setApartmentCode] = useState("");
    const [plates, setPlates] = useState([""]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

  const addPlateInput = () => {
    if (plates.length >= 4) return;
    setPlates([...plates, ""]);
  };

  const updatePlate = (index: number, value: string) => {
    const updated = [...plates];
    updated[index] = value;
    setPlates(updated);
  };

  const removePlateInput = (index: number) => {
    setPlates(plates.filter((_, i) => i !== index));
  };

const submit = async () => {
  setMessage("");

  if (!apartment.trim()) {
    setMessage("Lütfen daire numarasını giriniz.");
    return;
  }

  if (!apartmentCode.trim()) {
    setMessage("Lütfen daire kodunu giriniz.");
    return;
  }

  const filledPlates = plates
    .map((p) => normalizePlate(p))
    .filter((p) => p.length > 0);

  for (const plate of filledPlates) {
    if (!isValidTurkishPlate(plate)) {
      setMessage(`Geçersiz plaka formatı: ${plate}`);
      return;
    }
  }

  setLoading(true);

  try {
    const apartmentDocId = `${block.charAt(0)}-${apartment.trim()}`;
    const apartmentRef = doc(db, "apartments", apartmentDocId);
    const apartmentSnap = await getDoc(apartmentRef);

    if (!apartmentSnap.exists()) {
      setMessage("Bu blok ve daire için kayıt kodu bulunamadı.");
      setLoading(false);
      return;
    }

    const apartmentData = apartmentSnap.data();

    if (
      apartmentData.code !== apartmentCode.trim().toUpperCase() ||
      apartmentData.block !== block ||
      apartmentData.apartment !== apartment.trim()
    ) {
      setMessage("Daire kodu hatalı. Lütfen blok, daire ve kodu kontrol ediniz.");
      setLoading(false);
      return;
    }

    const recordQuery = query(
      collection(db, "parkingRecords"),
      where("block", "==", block),
      where("apartment", "==", apartment.trim())
    );

    const recordSnapshot = await getDocs(recordQuery);

    if (recordSnapshot.empty) {
      await addDoc(collection(db, "parkingRecords"), {
        site,
        block,
        apartment: apartment.trim(),
        apartmentCode: apartmentCode.trim().toUpperCase(),
        plates: filledPlates,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setMessage("Kayıt başarıyla oluşturuldu.");
    } else {
      const existingRecord = recordSnapshot.docs[0];

      await updateDoc(doc(db, "parkingRecords", existingRecord.id), {
        plates: filledPlates,
        updatedAt: serverTimestamp(),
      });

      setMessage("Kayıt başarıyla güncellendi.");
    }

    setApartment("");
    setApartmentCode("");
    setPlates([""]);
  } catch (error) {
    console.error(error);
    setMessage("Kayıt sırasında hata oluştu.");
  } finally {
    setLoading(false);
  }
};

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8">
      <div className="mx-auto max-w-2xl rounded-3xl bg-white p-6 shadow-lg">
        <Link href="/" className="text-sm text-blue-600">
          ← Ana sayfa
        </Link>

        <h1 className="mt-4 text-2xl font-bold text-slate-900">
          Araç Kaydı Yap
        </h1>

        <p className="mt-2 text-sm text-slate-600">
          Lütfen blok, daire ve araç plakalarınızı giriniz.
        </p>

        <div className="mt-6 space-y-4">
            <div>
            <label className="text-sm font-medium text-slate-700">Site</label>
            <div className="mt-1 w-full rounded-xl border bg-slate-100 p-3 text-slate-700">
                Can Konakları Sitesi
            </div>
            </div>

          <div>
            <label className="text-sm font-medium text-slate-700">Blok</label>
            <select
              value={block}
              onChange={(e) => setBlock(e.target.value)}
              className="mt-1 w-full rounded-xl border p-3"
            >
              <option>A Blok</option>
              <option>B Blok</option>
              <option>C Blok</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700">
              Daire No
            </label>
            <input
              value={apartment}
              onChange={(e) => setApartment(e.target.value)}
              placeholder="Örn: 12"
              className="mt-1 w-full rounded-xl border p-3"
            />
            </div>
                  
            <div>
                <label className="text-sm font-medium text-slate-700">
                    Daire Kodu
                </label>
                <input
                    value={apartmentCode}
                    onChange={(e) => setApartmentCode(e.target.value.toUpperCase())}
                    placeholder="Örn: A12-K7X9"
                    className="mt-1 w-full rounded-xl border p-3"
                />
                <p className="mt-1 text-xs text-slate-500">
                    Bu kod site yönetimi tarafından her daireye özel verilir.
                </p>
            </div>

          <div>
            <label className="text-sm font-medium text-slate-700">
              Araç Plakaları
            </label>

            <div className="mt-2 space-y-2">
              {plates.map((plate, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    value={plate}
                    onChange={(e) => updatePlate(index, e.target.value)}
                    placeholder="Örn: 34 ABC 123"
                    className="w-full rounded-xl border p-3"
                  />

                  {plates.length > 1 && (
                    <button
                      onClick={() => removePlateInput(index)}
                      className="rounded-xl bg-red-100 px-3 text-red-700"
                    >
                      Sil
                    </button>
                  )}
                </div>
              ))}
            </div>

            <button
              onClick={addPlateInput}
              className="mt-3 rounded-xl bg-slate-200 px-4 py-2 text-sm font-medium"
            >
              + Araç Ekle
            </button>
          </div>

          {message && (
            <div className="rounded-xl bg-slate-100 p-3 text-sm text-slate-700">
              {message}
            </div>
          )}

          <button
            onClick={submit}
            disabled={loading}
            className="w-full rounded-2xl bg-blue-600 px-6 py-4 font-semibold text-white disabled:opacity-60"
          >
            {loading ? "Kaydediliyor..." : "Kaydı Tamamla"}
          </button>
        </div>
      </div>
    </main>
  );
}