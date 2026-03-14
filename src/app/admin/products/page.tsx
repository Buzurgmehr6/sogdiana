"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Product = {
  id: number;
  seller_id: string;
  title: string | null;
  description: string | null;
  price: number | null;
  category: string | null;
  whatsapp: string | null;
  images: string[] | null;
  is_published: boolean;
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [checkingAdmin, setCheckingAdmin] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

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
    loadProducts();
  }

  async function loadProducts() {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("id", { ascending: false });

    if (error) {
      console.log(error);
      alert("Ошибка загрузки товаров");
      return;
    }

    setProducts((data as Product[]) || []);
  }

  async function togglePublished(id: number, current: boolean) {
    const { error } = await supabase
      .from("products")
      .update({ is_published: !current })
      .eq("id", id);

    if (error) {
      console.log(error);
      alert("Ошибка изменения публикации");
      return;
    }

    setProducts((prev) =>
      prev.map((product) =>
        product.id === id
          ? { ...product, is_published: !current }
          : product
      )
    );
  }

  async function deleteProduct(id: number) {
    const confirmed = confirm("Удалить товар?");
    if (!confirmed) return;

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", id);

    if (error) {
      console.log(error);
      alert("Ошибка удаления товара");
      return;
    }

    setProducts((prev) => prev.filter((product) => product.id !== id));
  }

  if (checkingAdmin) {
    return (
      <main style={pageStyle}>
        <div style={boxStyle}>Проверка доступа...</div>
      </main>
    );
  }

  if (!isAdmin) return null;

  return (
    <main style={pageStyle}>
      <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
        <div style={{ display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap" }}>
          <a href="/admin/sellers" style={navBtn}>
            Продавцы
          </a>
          <a href="/" style={{ ...navBtn, background: "#2563eb" }}>
            На главную
          </a>
        </div>

        <h1 style={{ fontSize: "30px", marginBottom: "20px" }}>
          Модерация товаров
        </h1>

        <div style={{ display: "grid", gap: "14px" }}>
          {products.map((product) => (
            <div key={product.id} style={boxStyle}>
              <div style={{ fontSize: "20px", fontWeight: "bold", marginBottom: "8px" }}>
                {product.title}
              </div>

              <div style={{ marginBottom: "6px" }}>{product.description}</div>
              <div style={{ marginBottom: "6px" }}>Цена: {product.price}</div>
              <div style={{ marginBottom: "6px" }}>Категория: {product.category}</div>
              <div style={{ marginBottom: "6px" }}>WhatsApp: {product.whatsapp}</div>
              <div style={{ marginBottom: "10px" }}>Seller ID: {product.seller_id}</div>

              <div style={{ marginBottom: "14px" }}>
                Статус:{" "}
                <span
                  style={{
                    color: product.is_published ? "green" : "red",
                    fontWeight: "bold",
                  }}
                >
                  {product.is_published ? "Опубликован" : "Скрыт"}
                </span>
              </div>

              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <button
                  onClick={() => togglePublished(product.id, product.is_published)}
                  style={{
                    background: product.is_published ? "#f59e0b" : "#16a34a",
                    color: "#fff",
                    border: "none",
                    borderRadius: "10px",
                    padding: "10px 14px",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  {product.is_published ? "Скрыть" : "Опубликовать"}
                </button>

                <button
                  onClick={() => deleteProduct(product.id)}
                  style={{
                    background: "#dc2626",
                    color: "#fff",
                    border: "none",
                    borderRadius: "10px",
                    padding: "10px 14px",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  Удалить
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

const pageStyle: React.CSSProperties = {
  minHeight: "100vh",
  background: "#f5f5f5",
  padding: "20px",
  fontFamily: "Arial, sans-serif",
};

const boxStyle: React.CSSProperties = {
  background: "#fff",
  borderRadius: "14px",
  padding: "16px",
  border: "1px solid #ddd",
  boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
};

const navBtn: React.CSSProperties = {
  display: "inline-block",
  padding: "10px 14px",
  background: "#111827",
  color: "#fff",
  borderRadius: "10px",
  textDecoration: "none",
  fontWeight: "bold",
};