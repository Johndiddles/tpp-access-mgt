"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Plus } from "lucide-react";

interface Product {
  id: string;
  name: string;
  category: string;
}

interface OrderItem {
  id: string;
  productId: string;
  quantity: number;
  product: Product;
}

interface Order {
  id: string;
  status: string;
  customer: {
    id: string;
    email: string;
  };
  location: {
    id: string;
    name: string;
  };
  items: OrderItem[];
  createdAt: string;
}

interface Product {
  id: string;
  name: string;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState("");
  const { user } = useAuth();

  const [isCreating, setIsCreating] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [quantity, setQuantity] = useState(1);

  const fetchOrders = async () => {
    try {
      const response = await api.get("/orders");
      setOrders(response.data);
    } catch (err) {
      setError("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    if (user?.role === "CUSTOMER") {
      api
        .get("/products")
        .then((res) => setProducts(res.data))
        .catch(() => {});
    }
  }, [user]);

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;

    try {
      await api.post("/orders", {
        items: [{ productId: selectedProduct, quantity: Number(quantity) }],
      });
      setIsCreating(false);
      fetchOrders();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to create order");
    }
  };

  if (loading) return <div>Loading orders...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-900">Orders</h1>
        {user?.role === "CUSTOMER" && (
          <button
            onClick={() => setIsCreating(!isCreating)}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
          >
            <Plus className="-ml-1 mr-2 h-5 w-5" />
            New Order
          </button>
        )}
      </div>

      {isCreating && (
        <form
          onSubmit={handleCreateOrder}
          className="bg-white p-4 rounded shadow space-y-4"
        >
          <h3 className="text-lg font-medium">Create Order</h3>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Product
            </label>
            <select
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
            >
              <option value="">Select Product</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Quantity
            </label>
            <input
              type="number"
              min="1"
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
            >
              Submit
            </button>
          </div>
        </form>
      )}

      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul role="list" className="divide-y divide-gray-200">
          {orders.map((order) => (
            <li key={order.id} className="px-4 py-4 sm:px-6">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-indigo-600 truncate">
                  Order #{order.id.slice(0, 8)}
                </p>
                <div className="ml-2 flex-shrink-0 flex">
                  <p className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                    {order.status}
                  </p>
                </div>
              </div>
              <div className="mt-2 text-sm text-gray-500">
                <p>Items:</p>
                <ul className="list-disc ml-5">
                  {order.items.map((item) => (
                    <li key={item.id}>
                      {item.product.name} (Qty: {item.quantity})
                    </li>
                  ))}
                </ul>
              </div>
              {user?.role !== "CUSTOMER" && (
                <p className="mt-2 text-xs text-gray-400">
                  Customer: {order.customer.email} | Location:{" "}
                  {order.location.name}
                </p>
              )}
            </li>
          ))}
          {orders.length === 0 && (
            <li className="px-4 py-4 sm:px-6 text-gray-500">
              No orders found.
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
