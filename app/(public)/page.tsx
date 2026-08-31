"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { findGrave } from "@/services/graves";

export default function HomePage() {
  const router = useRouter();

  const [graveNumber, setGraveNumber] = useState("");
  const [name, setName] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const trimmedGraveNumber = graveNumber.trim();
    const trimmedName = name.trim();

    if (!trimmedGraveNumber && !trimmedName) {
      setError("Enter a Grave ID or a name to search.");
      return;
    }

    setLoading(true);

    try {
      // When both boxes are filled, this requires BOTH to match the same
      // record - grave_id=7 + name=imran only returns a hit if grave 7 is
      // actually named something containing "imran". If grave 7 exists
      // but under a different name, this correctly finds nothing rather
      // than returning grave 7 regardless.
      const result = await findGrave({
        graveId: trimmedGraveNumber || undefined,
        name: trimmedName || undefined,
        page: 1,
        pageSize: 20,
      });

      if (result.total === 0) {
        setError("No grave found.");
        return;
      }

      if (result.total === 1) {
        router.push(`/graves/${result.items[0].id}`);
        return;
      }

      // Multiple matches - carry the more specific criterion over so
      // /graves shows these results immediately, since its search bar
      // only supports one field at a time.
      const field = trimmedGraveNumber ? "old_grave_id" : "deceased_name";
      const term = trimmedGraveNumber || trimmedName;
      router.push(`/graves?field=${field}&term=${encodeURIComponent(term)}`);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const fieldClasses =
    "h-12 w-full rounded-lg border border-gray-200 bg-white px-4 text-[15px] text-gray-900 placeholder:text-gray-400 outline-none focus:border-black";

  return (
    <main>
      <section className="flex flex-col items-center px-6 pt-6">
        <div className="w-full max-w-[638px]">
          <h1 className="font-serif text-5xl sm:text-6xl text-gray-900">Find Your Loved Ones</h1>

          <form onSubmit={handleSubmit} className="mt-10 w-full">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Grave ID"
                value={graveNumber}
                onChange={(e) => setGraveNumber(e.target.value)}
                className={fieldClasses}
              />
              <input
                type="text"
                placeholder="Enter name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={fieldClasses}
              />
            </div>

            <div className="mt-6 flex justify-center">
              <button
                type="submit"
                disabled={loading}
                className="h-12 w-64 rounded-lg bg-black text-white transition hover:opacity-90 disabled:opacity-60"
              >
                {loading ? "Searching..." : "Find Grave"}
              </button>
            </div>

            {error && <p className="mt-4 text-red-600">{error}</p>}
          </form>
        </div>
      </section>

      <div className="mt-11">
        <Image
          src="/hands.png"
          alt="Hands"
          width={1800}
          height={500}
          className="w-full object-cover"
        />
      </div>
    </main>
  );
}