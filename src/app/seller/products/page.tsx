"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Product = {
  id: number;
  title: string | null;
  description: string | null;
  price: number | null;
  category: string | null;
  whatsapp: string | null;
};

export default function SellerProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    loadMyProducts();
  }, []);

  async function loadMyProducts() {
    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;

    if (!user) {
      alert("Сначала войди");
      window.location.href = "/auth";
      return;
    }

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("seller_id", user.id)
      .order("id", { ascending: false });

    if (error) {
      console.log(error);
      return;
    }

    setProducts((data as Product[]) || []);
  }

  async function deleteProduct(id: number) {
    const confirmed = confirm("Удалить товар?");
    if (!confirmed) return;

    const { error } = await supabase.from("products").delete().eq("id", id);

    if (error) {
      console.log(error);
      alert("Ошибка удаления");
      return;
    }

    setProducts((prev) => prev.filter((p) => p.id !== id));
  }

  return (
    <main style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
      <h1 style={{ fontSize: "28px", marginBottom: "18px" }}>Мои товары</h1>

      <div style={{ display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap" }}>
        <a
          href="/seller/add"
          style={{
            display: "inline-block",
            padding: "10px 14px",
            background: "#16a34a",
            color: "#fff",
            borderRadius: "10px",
            textDecoration: "none",
            fontWeight: "bold",
          }}
        >
          + Добавить товар
        </a>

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
      </div>

      <div style={{ display: "grid", gap: "12px" }}>
        {products.map((p) => (
          <div
            key={p.id}
            style={{
              background: "#fff",
              border: "1px solid #ddd",
              borderRadius: "12px",
              padding: "14px",
            }}
          >
            <h3 style={{ marginBottom: "8px" }}>{p.title}</h3>
            <p>{p.description}</p>
            <strong>{p.price}</strong>
            <p>{p.category}</p>
            <p>{p.whatsapp}</p>

            <div style={{ display: "flex", gap: "10px", marginTop: "12px", flexWrap: "wrap" }}>
              <a
                href={`/seller/edit/${p.id}`}
                style={{
                  background: "#2563eb",
                  color: "#fff",
                  borderRadius: "8px",
                  padding: "8px 12px",
                  textDecoration: "none",
                  fontWeight: "bold",
                }}
              >
                Редактировать
              </a>

              <button
                onClick={() => deleteProduct(p.id)}
                style={{
                  background: "#dc2626",
                  color: "#fff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "8px 12px",
                  cursor: "pointer",
                  fontWeight: "bold",
                }}
              >
                Удалить
              </button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}