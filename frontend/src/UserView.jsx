import React, { useState, useEffect } from "react";

export default function UserView({ API }) {
  const [customerName, setCustomerName] = useState("anam");
  const [liveItems, setLiveItems] = useState([]);
  const [receipt, setReceipt] = useState(null);

  const loadLive = async () => {
    try {
      const res = await fetch(`${API}/live-auctions`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setLiveItems(
          data.map((item) => ({
            ...item,
            current_price: Math.max(0, item.base_price - (item.seconds_passed || 0))
          }))
        );
      } else {
        setLiveItems([]);
      }
    } catch (e) {
      console.error("Error loading live auctions:", e);
      setLiveItems([]);
    }
  };

  useEffect(() => {
    loadLive();
    const timer = setInterval(() => {
      setLiveItems((items) =>
        items.map((item) => ({
          ...item,
          current_price: Math.max(0, item.current_price - 1)
        }))
      );
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const buyProduct = async (id) => {
    if (!customerName) return alert("Please enter your name first");

    try {
      const res = await fetch(`${API}/buy-product`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, customer_name: customerName })
      });
      const data = await res.json();
      if (data && data.bought_price !== undefined) {
        setReceipt(data);
      } else {
        alert(data.message || "Could not buy item");
      }
      loadLive();
    } catch (e) {
      alert("Error buying product: " + e.message);
    }
  };

  const pricePercent = (item) =>
    Math.max(0, Math.min(100, (item.current_price / item.base_price) * 100));

  return (
    <div>
      <h2 className="section-title">📡 User Live Auction</h2>

      <div className="box name-box">
        <label>Your Name:</label>
        <input
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          placeholder="Enter your name"
        />
      </div>

      {receipt && (
        <div className="receipt">
          <div className="success-icon">✓</div>
          <h3>Purchase Successful!</h3>
          <p>👤 Name: {receipt.customer_name}</p>
          <p>📦 Product: {receipt.product_name}</p>
          <p>💰 Original Price: {receipt.original_price} Taka</p>
          <p>🛒 Bought For: {receipt.bought_price} Taka</p>
          <div className="saved">💚 You Saved: {receipt.saved_amount} Taka</div>
        </div>
      )}

      <div className="auction-box">
        <h3>🔨 Live Auctions Table</h3>
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Original Price</th>
              <th>Live Price</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {!Array.isArray(liveItems) || liveItems.length === 0 ? (
              <tr>
                <td colSpan="4" className="empty">No live auctions available</td>
              </tr>
            ) : (
              liveItems.map((item) => (
                <tr key={item.id}>
                  <td><strong>{item.name}</strong></td>
                  <td>{item.base_price} Taka</td>
                  <td>
                    <div
                      className="price-circle"
                      style={{ "--progress": `${pricePercent(item)}%` }}
                    >
                      <div className="circle-content">
                        <small>LIVE PRICE</small>
                        <strong>{item.current_price}</strong>
                        <span>Taka</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <button className="buy-btn" onClick={() => buyProduct(item.id)}>
                      🛒 Buy Now
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}