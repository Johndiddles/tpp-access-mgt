"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Plus } from "lucide-react";

interface Location {
  id: string;
  name: string;
}

export default function LocationsPage() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [newLocation, setNewLocation] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchLocations = async () => {
    try {
      const response = await api.get("/locations");
      setLocations(response.data);
    } catch (err) {
      setError("Failed to fetch locations");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLocations();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLocation) return;
    try {
      await api.post("/locations", { name: newLocation });
      setNewLocation("");
      fetchLocations();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to create location");
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900">Locations</h1>

      <form onSubmit={handleCreate} className="flex gap-4">
        <input
          type="text"
          placeholder="New Location Name"
          className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md p-2 border"
          value={newLocation}
          onChange={(e) => setNewLocation(e.target.value)}
        />
        <button
          type="submit"
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
        >
          <Plus className="-ml-1 mr-2 h-5 w-5" />
          Add
        </button>
      </form>

      <ul className="bg-white shadow overflow-hidden sm:rounded-md divide-y divide-gray-200">
        {locations.map((loc) => (
          <li key={loc.id} className="px-4 py-4 sm:px-6">
            {loc.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
