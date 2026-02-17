"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Plus } from "lucide-react";

interface Product {
  id: string;
  name: string;
  category: string;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProducts = async () => {
    try {
      const response = await api.get("/products");
      setProducts(response.data);
    } catch (err) {
      setError("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newCategory) return;
    try {
      await api.post("/products", { name: newName, category: newCategory });
      setNewName("");
      setNewCategory("");
      fetchProducts();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to create product");
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900">Products</h1>

      <form
        onSubmit={handleCreate}
        className="flex gap-4 items-end bg-white p-4 rounded shadow"
      >
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700">
            Name
          </label>
          <input
            type="text"
            className="mt-1 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md p-2 border"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700">
            Category
          </label>
          <input
            type="text"
            className="mt-1 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md p-2 border"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 mb-0.5"
        >
          <Plus className="-ml-1 mr-2 h-5 w-5" />
          Add
        </button>
      </form>

      <ul className="bg-white shadow overflow-hidden sm:rounded-md divide-y divide-gray-200">
        {products.map((prod) => (
          <li key={prod.id} className="px-4 py-4 sm:px-6 flex justify-between">
            <span className="font-medium text-indigo-600">{prod.name}</span>
            <span className="text-gray-500">{prod.category}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
