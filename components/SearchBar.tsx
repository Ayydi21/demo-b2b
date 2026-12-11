"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SearchBar() {
  const router = useRouter();

  const [search, setSearch] = useState("");

  const handleSearch = () => {
    router.push(
      `/products?search=${encodeURIComponent(search)}`
    );
  };

  return (
    <div className="flex gap-2">

      <input
        type="text"
        placeholder="Search products..."
        value={search}
        onChange={(e) =>
          setSearch(e.target.value)
        }
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            handleSearch();
          }
        }}
        className="w-full border rounded-lg px-4 py-3"
      />

      <button
        onClick={handleSearch}
        className="bg-blue-600 text-white px-6 rounded-lg"
      >
        Search
      </button>

    </div>
  );
}