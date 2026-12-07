import { useNavigate } from "react-router-dom";
import "./Dashboard.css";

export default function Dashboard() {
  const navigate = useNavigate();

  return (
    <main className="admin-dashboard">
      <div className="admin-dashboard__header">
        <h1>SS Cake Factory</h1>
        <p>Admin Dashboard</p>
      </div>

      <div className="admin-dashboard__grid">
        <button
          className="admin-dashboard__card"
          onClick={() => navigate("/admin/products")}
        >
          <div className="admin-dashboard__icon">🍰</div>
          <h2>Product Edit</h2>
          <p>Manage cake products, prices, images and availability.</p>
        </button>

        <button
          className="admin-dashboard__card"
          onClick={() => navigate("/admin/celebrations")}
        >
          <div className="admin-dashboard__icon">🎉</div>
          <h2>Celebrations Edit</h2>
          <p>Publish celebration images, videos, titles and details.</p>
        </button>

        <button
          className="admin-dashboard__card"
          onClick={() => navigate("/admin/orders")}
        >
          <div className="admin-dashboard__icon">📦</div>
          <h2>Orders</h2>
          <p>Review customer orders and update fulfilment status.</p>
        </button>

        <button
          className="admin-dashboard__card"
          onClick={() => navigate("/admin/content")}
        >
          <div className="admin-dashboard__icon">📝</div>
          <h2>Website Content</h2>
          <p>Manage published messages and editable website text.</p>
        </button>

      </div>
    </main>
  );
}