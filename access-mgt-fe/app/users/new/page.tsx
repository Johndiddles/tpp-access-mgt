"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

interface Location {
  id: string;
  name: string;
}

interface Product {
  id: string;
  name: string;
}

export default function CreateUserPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("CUSTOMER");
  const [locations, setLocations] = useState<Location[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedLocation, setSelectedLocation] = useState("");
  const [selectedProduct, setSelectedProduct] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { user: currentUser } = useAuth();

  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const [locRes, prodRes] = await Promise.all([
          api.get("/locations").catch(() => ({ data: [] })),
          api.get("/products").catch(() => ({ data: [] })),
        ]);
        setLocations(locRes.data);
        setProducts(prodRes.data);
      } catch (err) {
        console.error("Failed to fetch metadata", err);
      }
    };
    fetchMetadata();
  }, []);

  useEffect(() => {
    if (currentUser?.role === "LOCATION_MANAGER") {
      setSelectedLocation(currentUser?.managedLocationId || "");
    }
  }, [currentUser]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const payload: any = {
      email,
      password,
      role,
    };

    if (role === "LOCATION_MANAGER") {
      payload.managedLocationId = selectedLocation;
    } else if (role === "CUSTOMER") {
      payload.locationId = selectedLocation;
    } else if (role === "PRODUCT_MANAGER") {
      payload.managedProductId = selectedProduct;
    }

    try {
      await api.post("/users", payload);
      router.push("/users");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to create user");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">
        Create New User
      </h1>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 bg-white p-6 shadow rounded-lg"
      >
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Email
          </label>
          <input
            type="email"
            required
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Password
          </label>
          <input
            type="password"
            required
            minLength={8}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Role
          </label>
          <select
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="CUSTOMER">Customer</option>
            {currentUser?.role === "ADMIN" && (
              <>
                <option value="LOCATION_MANAGER">Location Manager</option>
                <option value="PRODUCT_MANAGER">Product Manager</option>
                <option value="ADMIN">Admin</option>
              </>
            )}
          </select>
        </div>

        {currentUser?.role === "ADMIN" &&
          (role === "CUSTOMER" || role === "LOCATION_MANAGER") && (
            <div>
              <label className="block text-sm font-medium text-gray-700">
                {role === "CUSTOMER" ? "Assigned Location" : "Managed Location"}
              </label>
              <select
                required
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
              >
                <option value="">Select a location</option>
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name}
                  </option>
                ))}
              </select>
            </div>
          )}

        {role === "PRODUCT_MANAGER" && (
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Managed Product
            </label>
            <select
              required
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
            >
              <option value="">Select a product</option>
              {products.map((prod) => (
                <option key={prod.id} value={prod.id}>
                  {prod.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {error && <div className="text-red-500 text-sm">{error}</div>}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400"
          >
            {loading ? "Creating..." : "Create User"}
          </button>
        </div>
      </form>
    </div>
  );
}
