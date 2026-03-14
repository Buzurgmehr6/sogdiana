"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type SellerProfile = {
  id: string;
  full_name: string | null;
  whatsapp: string | null;
  is_verified: boolean;
  created_at: string;
};

export default function AdminSellersPage() {
  const [sellers, setSellers] = useState<SellerProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(true);

  useEffect(() => {
    checkAdmin();
  }, []);

  async function checkAdmin() {
    setCheckingAdmin(true);

    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;

    if (!user) {
      setCheckingAdmin(false);
      alert("Сначала войди");
      window.location.href = "/auth";
      return;
    }

    const { data, error } = await supabase
      .from("admins")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    setCheckingAdmin(false);

    if (error) {
      console.log(error);
      alert("Ошибка проверки администратора");
      return;
    }

    if (!data) {
      alert("У тебя нет доступа к admin panel");
      window.location.href = "/";
      return;
    }

    setIsAdmin(true);
    loadSellers();
  }

  async function loadSellers() {
    setLoading(true);

    const { data, error } = await supabase
      .from("seller_profiles")
      .select("*")
      .order("created_at", { ascending: false });

    setLoading(false);

    if (error) {
      console.log(error);
      alert("Ошибка загрузки продавцов");
      return;
    }

    setSellers((data as SellerProfile[]) || []);
  }

  async function verifySeller(id: string, currentValue: boolean) {
    const { error } = await supabase
      .from("seller_profiles")
      .update({ is_verified: !currentValue })
      .eq("id", id);

    if (error) {
      console.log(error);
      alert("Ошибка изменения статуса продавца");
      return;
    }

    setSellers((prev) =>
      prev.map((seller) =>
        seller.id === id
          ? { ...seller, is_verified: !currentValue }
          : seller
      )
    );
  }

  if (checkingAdmin) {
    return (
      <main
        style={{
          minHeight: "100vh",
          background: "#f5f5f5",
          padding: "20px",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div
          style={{
            maxWidth: "900px",
            margin: "0 auto",
            background: "#fff",
            borderRadius: "14px",
            padding: "20px",
          }}
        >
          Проверка доступа...
        </div>
      </main>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#f5f5f5",
        padding: "20px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          maxWidth: "900px",
          margin: "0 auto",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: "10px",
            marginBottom: "20px",
            flexWrap: "wrap",
          }}
        >
          <a
            href="/"
            style={{
              display: "inline-block",
              padding: "10px 14px",
              background: "#2563eb",
              color: "#fff",
              borderRadius: "10px",
              textDecoration: "none",
              fontWeight: "bold",
            }}
          >
            На главную
          </a>

          <a
            href="/admin/products"
            style={{
              display: "inline-block",
              padding: "10px 14px",
              background: "#111827",
              color: "#fff",
              borderRadius: "10px",
              textDecoration: "none",
              fontWeight: "bold",
            }}
          >
            Товары
          </a>
        </div>

        <h1 style={{ fontSize: "30px", marginBottom: "20px" }}>
          Модерация продавцов
        </h1>

        {loading ? (
          <p>Загрузка...</p>
        ) : sellers.length === 0 ? (
          <p>Продавцов пока нет.</p>
        ) : (
          <div style={{ display: "grid", gap: "14px" }}>
            {sellers.map((seller) => (
              <div
                key={seller.id}
                style={{
                  background: "#fff",
                  borderRadius: "14px",
                  padding: "16px",
                  border: "1px solid #ddd",
                  boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
                }}
              >
                <div
                  style={{
                    marginBottom: "8px",
                    fontWeight: "bold",
                    fontSize: "20px",
                  }}
                >
                  {seller.full_name || "Без имени"}
                </div>

                <div style={{ marginBottom: "6px", color: "#444" }}>
                  WhatsApp: {seller.whatsapp || "-"}
                </div>

                <div style={{ marginBottom: "10px", color: "#555" }}>
                  ID: {seller.id}
                </div>

                <div style={{ marginBottom: "14px" }}>
                  Статус:{" "}
                  <span
                    style={{
                      color: seller.is_verified ? "green" : "red",
                      fontWeight: "bold",
                    }}
                  >
                    {seller.is_verified ? "Проверен" : "Не проверен"}
                  </span>
                </div>

                <button
                  onClick={() => verifySeller(seller.id, seller.is_verified)}
                  style={{
                    background: seller.is_verified ? "#dc2626" : "#16a34a",
                    color: "#fff",
                    border: "none",
                    borderRadius: "10px",
                    padding: "10px 14px",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  {seller.is_verified ? "Снять проверку" : "Подтвердить продавца"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}