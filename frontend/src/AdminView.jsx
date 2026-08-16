import React, { useState, useEffect } from "react";

export default function AdminView({ API }) {
    const [name, setName] = useState("");
    const [basePrice, setBasePrice] = useState("");
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);

    const loadAdmin = async () => {
        try {
            const pRes = await fetch(`${API}/admin-products`);
            const pData = await pRes.json();
            setProducts(Array.isArray(pData) ? pData : []);
        } catch (e) {
            console.error("Error loading products:", e);
            setProducts([]);
        }

        try {
            const oRes = await fetch(`${API}/admin-orders`);
            const oData = await oRes.json();
            setOrders(Array.isArray(oData) ? oData : []);
        } catch (e) {
            console.error("Error loading orders:", e);
            setOrders([]);
        }
    };

    useEffect(() => {
        loadAdmin();
    }, []);

    const addProduct = async () => {
        if (!name || !basePrice) return alert("Enter both Name and Base Price");
        try {
            await fetch(`${API}/add-product`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, base_price: basePrice })
            });
            setName("");
            setBasePrice("");
            loadAdmin();
        } catch (e) {
            alert("Error adding product: " + e.message);
        }
    };

    const startAuction = async (id) => {
        try {
            await fetch(`${API}/start-auction/${id}`, { method: "POST" });
            loadAdmin();
        } catch (e) {
            alert("Error starting auction: " + e.message);
        }
    };

    return (
        <div>
            <h2 className="section-title">⚙ Admin Panel</h2>

            <div className="box">
                <h3>➕ Add Product</h3>
                <input
                    placeholder="Product Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
                <input
                    type="number"
                    placeholder="Base Price"
                    value={basePrice}
                    onChange={(e) => setBasePrice(e.target.value)}
                />
                <button onClick={addProduct}>Save Product</button>
            </div>

            <div className="box">
                <h3>📦 All Products</h3>
                <table>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Base Price</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {!Array.isArray(products) || products.length === 0 ? (
                            <tr>
                                <td colSpan="4" className="empty">No products added yet</td>
                            </tr>
                        ) : (
                            products.map((product) => (
                                <tr key={product.id}>
                                    <td>{product.name}</td>
                                    <td>{product.base_price} Taka</td>
                                    <td className={product.status === "sold" ? "sold" : "active-status"}>
                                        {product.status}
                                    </td>
                                    <td>
                                        {product.status === "draft" && (
                                            <button onClick={() => startAuction(product.id)}>
                                                Start Auction
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <div className="box">
                <h3>📊 Purchased Products Report</h3>
                <table>
                    <thead>
                        <tr>
                            <th>Customer</th>
                            <th>Product</th>
                            <th>Original Price</th>
                            <th>Bought Price</th>
                            <th>Saved Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        {!Array.isArray(orders) || orders.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="empty">No orders placed yet</td>
                            </tr>
                        ) : (
                            orders.map((order) => (
                                <tr key={order.id}>
                                    <td>{order.customer_name}</td>
                                    <td>{order.product_name}</td>
                                    <td>{order.original_price} Taka</td>
                                    <td>{order.bought_price} Taka</td>
                                    <td className="saved-text">{order.saved_amount} Taka</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}