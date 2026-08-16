import React, { useState } from "react";
import "./App.css";
import UserView from "./UserView";
import AdminView from "./AdminView";

const API = "http://localhost:5000";

export default function App() {
    const [page, setPage] = useState("user");

    return (
        <div className="container">
            <h1 className="page-title">Dutch Auction System</h1>

            <div className="nav">
                <button
                    className={page === "user" ? "active" : ""}
                    onClick={() => setPage("user")}
                >
                    👤 User View
                </button>
                <button
                    className={page === "admin" ? "active" : ""}
                    onClick={() => setPage("admin")}
                >
                    🛡 Admin View
                </button>
            </div>

            {page === "user" ? <UserView API={API} /> : <AdminView API={API} />}
        </div>
    );
}