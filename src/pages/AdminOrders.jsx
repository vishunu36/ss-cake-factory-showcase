import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import "./AdminManagement.css";

const orderStatuses = ["pending", "confirmed", "in_production", "ready", "completed", "cancelled"];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadOrders = useCallback(async () => {
    const { data, error } = await supabase
      .from("sscf_orders")
      .select("id, status, subtotal, notes, created_at, customer_id, sscf_customers(name, phone), sscf_order_items(product_name, quantity, unit_price)")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Could not load orders:", error);
      setMessage("Orders could not be loaded. Check database access and try again.");
      return;
    }

    setOrders(data || []);
    setMessage("");
  }, []);

  useEffect(() => {
    let active = true;
    const startLoading = async () => {
      await Promise.resolve();
      await loadOrders();
      if (active) setLoading(false);
    };
    void startLoading();
    return () => {
      active = false;
    };
  }, [loadOrders]);

  const updateOrder = async (order, changes) => {
    setMessage("");
    const { error } = await supabase.from("sscf_orders").update({
      ...changes,
      updated_at: new Date().toISOString(),
    }).eq("id", order.id);

    if (error) {
      console.error("Could not update order:", error);
      setMessage("Order update failed. Please try again.");
      return;
    }
    setMessage("Order updated.");
    await loadOrders();
  };

  if (loading) return <p className="admin-management__status">Loading orders...</p>;

  return (
    <main className="admin-management">
      <header className="admin-management__header">
        <h1>Orders</h1>
        <p>Review customer orders and update their fulfilment status.</p>
      </header>
      {message && <p className="admin-management__message" role="status">{message}</p>}
      {orders.length === 0 && <p>No orders found.</p>}
      <div className="admin-management__list">
        {orders.map((order) => {
          const customer = Array.isArray(order.sscf_customers) ? order.sscf_customers[0] : order.sscf_customers;
          return (
            <article className="admin-management__card" key={order.id}>
              <div className="admin-management__row">
                <div>
                  <h2>Order {order.id.slice(0, 8)}</h2>
                  <p>{new Date(order.created_at).toLocaleString()} · ₹{Number(order.subtotal).toFixed(2)}</p>
                  <p>{customer?.name || "Customer"}{customer?.phone ? ` · ${customer.phone}` : ""}</p>
                </div>
                <label>
                  Status
                  <select value={order.status} onChange={(event) => updateOrder(order, { status: event.target.value })}>
                    {orderStatuses.map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}
                  </select>
                </label>
              </div>
              {order.sscf_order_items?.length > 0 && (
                <ul className="admin-management__order-items">
                  {order.sscf_order_items.map((item, index) => (
                    <li key={`${item.product_name}-${index}`}>{item.quantity} × {item.product_name} — ₹{Number(item.unit_price).toFixed(2)}</li>
                  ))}
                </ul>
              )}
              <label className="admin-management__notes">
                Order notes
                <textarea
                  key={`${order.id}-${order.notes}`}
                  rows="2"
                  defaultValue={order.notes}
                  onBlur={(event) => {
                    if (event.target.value !== order.notes) updateOrder(order, { notes: event.target.value });
                  }}
                />
              </label>
            </article>
          );
        })}
      </div>
    </main>
  );
}
