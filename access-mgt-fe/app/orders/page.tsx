"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Loader, Plus } from "lucide-react";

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
  const [newOrderItems, setNewOrderItems] = useState<
    { productId: string; quantity: number }[]
  >([{ productId: "", quantity: 1 }]);

  const fetchOrders = async () => {
    try {
      const response = await api.get("/orders");
      console.log({ response });
      setOrders(response.data);
    } catch (err) {
      setError("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await api.get("/products");
      setProducts(response.data);
    } catch (err) {
      setError("Failed to fetch products");
    }
  };

  const handleAddOrderItem = () => {
    setNewOrderItems([...newOrderItems, { productId: "", quantity: 1 }]);
  };

  const handleRemoveOrderItem = (index: number) => {
    const items = [...newOrderItems];
    items.splice(index, 1);
    setNewOrderItems(items);
  };

  const handleUpdateOrderItem = (
    index: number,
    field: "productId" | "quantity",
    value: any,
  ) => {
    const items = [...newOrderItems];
    // @ts-ignore
    items[index][field] = value;
    setNewOrderItems(items);
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const validItems = newOrderItems.filter(
      (i) => i.productId && i.quantity > 0,
    );
    if (validItems.length === 0) {
      alert("Please add at least one valid item");
      return;
    }

    try {
      await api.post("/orders", {
        items: validItems,
      });
      setIsCreating(false);
      setNewOrderItems([{ productId: "", quantity: 1 }]);
      fetchOrders();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to create order");
    }
  };

  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [editStatus, setEditStatus] = useState("");
  const [editItems, setEditItems] = useState<OrderItem[]>([]);

  const startEdit = (order: Order) => {
    setEditingOrder(order);
    setEditStatus(order.status);
    setEditItems(order.items.map((i) => ({ ...i }))); // Deep copy
  };

  const cancelEdit = () => {
    setEditingOrder(null);
    setEditStatus("");
    setEditItems([]);
  };

  const handleUpdateItemQty = (index: number, qty: number) => {
    const newItems = [...editItems];
    newItems[index].quantity = qty;
    setEditItems(newItems);
  };

  const handleRemoveItem = (index: number) => {
    const newItems = [...editItems];
    newItems.splice(index, 1);
    setEditItems(newItems);
  };

  const handleAddItem = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    // Check if already exists
    const existing = editItems.find((i) => i.productId === productId);
    if (existing) {
      existing.quantity += 1;
      setEditItems([...editItems]);
    } else {
      setEditItems([
        ...editItems,
        { id: "temp_" + Date.now(), productId, quantity: 1, product },
      ]);
    }
  };

  const saveOrder = async () => {
    if (!editingOrder) return;
    try {
      await api.put(`/orders/${editingOrder.id}`, {
        items: editItems.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
        })),
        status: editStatus,
      });
      cancelEdit();
      fetchOrders();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to update order");
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!confirm("Are you sure you want to delete this order?")) return;
    try {
      await api.delete(`/orders/${orderId}`);
      fetchOrders();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to delete order");
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchProducts();
  }, []);

  console.log({ loading });

  if (loading)
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader />
      </div>
    );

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
          <div className="space-y-2">
            {newOrderItems.map((item, index) => (
              <div key={index} className="flex space-x-2 items-end">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700">
                    Product
                  </label>
                  <select
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                    value={item.productId}
                    onChange={(e) =>
                      handleUpdateOrderItem(index, "productId", e.target.value)
                    }
                  >
                    <option value="">Select Product</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="w-24">
                  <label className="block text-sm font-medium text-gray-700">
                    Qty
                  </label>
                  <input
                    type="number"
                    min="1"
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    value={item.quantity}
                    onChange={(e) =>
                      handleUpdateOrderItem(
                        index,
                        "quantity",
                        e.target.valueAsNumber,
                      )
                    }
                  />
                </div>
                {newOrderItems.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveOrderItem(index)}
                    className="text-red-600 hover:text-red-900 text-sm font-medium mb-2"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>

          <div>
            <button
              type="button"
              onClick={handleAddOrderItem}
              className="text-sm text-indigo-600 hover:text-indigo-900"
            >
              + Add Another Item
            </button>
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
          {orders?.map((order) => (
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
                {editingOrder?.id === order.id && user?.role === "CUSTOMER" ? (
                  <div className="space-y-2 mt-2 border p-2 rounded">
                    {editItems.map((item, idx) => (
                      <div
                        key={item.id}
                        className="flex justify-between items-center"
                      >
                        <span>{item.product.name}</span>
                        <div className="flex items-center space-x-2">
                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) =>
                              handleUpdateItemQty(idx, parseInt(e.target.value))
                            }
                            className="w-16 border rounded p-1"
                          />
                          <button
                            onClick={() => handleRemoveItem(idx)}
                            className="text-red-500 text-xs"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                    <div className="flex space-x-2 mt-2">
                      <select
                        className="border rounded p-1 text-sm flex-1"
                        onChange={(e) => {
                          if (e.target.value) {
                            handleAddItem(e.target.value);
                            e.target.value = "";
                          }
                        }}
                      >
                        <option value="">Add Product...</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ) : (
                  <ul className="list-disc ml-5">
                    {order.items.map((item) => (
                      <li key={item.id}>
                        {item.product.name} (Qty: {item.quantity})
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              {editingOrder?.id === order.id &&
                (user?.role === "ADMIN" ||
                  user?.role === "LOCATION_MANAGER" ||
                  user?.role === "PRODUCT_MANAGER") && (
                  <div className="mt-2">
                    <label className="text-sm font-medium mr-2">Status:</label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                      className="border rounded p-1 text-sm"
                    >
                      <option value="PENDING">PENDING</option>
                      <option value="SHIPPED">SHIPPED</option>
                      <option value="DELIVERED">DELIVERED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                  </div>
                )}
              {user?.role !== "CUSTOMER" && (
                <p className="mt-2 text-xs text-gray-400">
                  Customer: {order.customer.email} | Location:{" "}
                  {order.location.name}
                </p>
              )}
              <div className="mt-2 flex justify-end space-x-2">
                {editingOrder?.id === order.id ? (
                  <>
                    <button
                      onClick={saveOrder}
                      className="text-green-600 hover:text-green-900 text-sm font-medium"
                    >
                      Save
                    </button>
                    <button
                      onClick={cancelEdit}
                      className="text-gray-600 hover:text-gray-900 text-sm font-medium"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    {order.status !== "CANCELLED" &&
                      order.status !== "DELIVERED" && (
                        <button
                          onClick={() => startEdit(order)}
                          className="text-indigo-600 hover:text-indigo-900 text-sm font-medium"
                        >
                          Edit
                        </button>
                      )}
                    <button
                      onClick={() => handleDeleteOrder(order.id)}
                      className="text-red-600 hover:text-red-900 text-sm font-medium"
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            </li>
          ))}
          {orders?.length === 0 && (
            <li className="px-4 py-4 sm:px-6 text-gray-500">
              No orders found.
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
