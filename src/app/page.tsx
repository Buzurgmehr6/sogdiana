"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

type Product = {
  id: number;
  title: string | null;
  description: string | null;
  price: number | null;
  category: string | null;
  whatsapp: string | null;
  images: string[] | null;
  is_published: boolean;
};

const categories = [
  { name: "Все", icon: "🗂️" },
  { name: "Мото", icon: "🏍️" },
  { name: "Солнце", icon: "☀️" },
  { name: "Строй", icon: "🏗️" },
  { name: "Электро", icon: "📱" },
  { name: "Оборуд", icon: "⚙️" },
  { name: "Запч", icon: "🔩" },
  { name: "Двери", icon: "🚪" },
];

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("Все");
  const [favorites, setFavorites] = useState<number[]>([]);
  const [activeTab, setActiveTab] = useState<"home" | "favorites">("home");
  const [search, setSearch] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProducts();
  }, []);

  async function loadProducts() {
    setLoading(true);

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("is_published", true)
      .order("id", { ascending: false });

    setLoading(false);

    if (error) {
      console.log(error);
      return;
    }

    setProducts((data as Product[]) || []);
  }

  function toggleFavorite(id: number) {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  }

  const shownProducts = useMemo(() => {
    let result = [...products];

    if (selectedCategory !== "Все") {
      result = result.filter((p) => p.category === selectedCategory);
    }

    if (search.trim()) {
      const q = search.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.title?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q)
      );
    }

    if (minPrice.trim()) {
      result = result.filter((p) => Number(p.price || 0) >= Number(minPrice));
    }

    if (maxPrice.trim()) {
      result = result.filter((p) => Number(p.price || 0) <= Number(maxPrice));
    }

    if (activeTab === "favorites") {
      result = result.filter((p) => favorites.includes(p.id));
    }

    return result;
  }, [products, selectedCategory, search, minPrice, maxPrice, activeTab, favorites]);

  return (
    <main
      style={{
        background: "#f5f5f5",
        minHeight: "100vh",
        padding: "14px",
        paddingBottom: "90px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "14px",
          gap: "10px",
        }}
      >
        <h1 style={{ fontSize: "24px", margin: 0, fontWeight: "bold" }}>
          BSBOX
        </h1>

        <a
          href="/auth"
          style={{
            background: "#111827",
            color: "#fff",
            padding: "10px 12px",
            borderRadius: "10px",
            textDecoration: "none",
            fontWeight: "bold",
            whiteSpace: "nowrap",
          }}
        >
          Вход
        </a>
      </div>

      <div
        style={{
          background: "#fff",
          borderRadius: "14px",
          padding: "12px",
          marginBottom: "14px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
        }}
      >
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Поиск товара..."
          style={{
            width: "100%",
            padding: "12px",
            borderRadius: "10px",
            border: "1px solid #ddd",
            marginBottom: "10px",
            boxSizing: "border-box",
            fontSize: "14px",
          }}
        />

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap: "8px",
          }}
        >
          <input
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Мин цена"
            type="number"
            style={{
              width: "100%",
              padding: "10px",
              borderRadius: "10px",
              border: "1px solid #ddd",
              boxSizing: "border-box",
            }}
          />

          <input
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Макс цена"
            type="number"
            style={{
              width: "100%",
              padding: "10px",
              borderRadius: "10px",
              border: "1px solid #ddd",
              boxSizing: "border-box",
            }}
          />
        </div>
      </div>

      {activeTab === "home" && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "8px",
            marginBottom: "16px",
          }}
        >
          {categories.map((cat) => (
            <button
              key={cat.name}
              onClick={() => setSelectedCategory(cat.name)}
              style={{
                background:
                  selectedCategory === cat.name ? "#eaf3ff" : "#fff",
                border:
                  selectedCategory === cat.name
                    ? "2px solid #3b82f6"
                    : "1px solid #ddd",
                borderRadius: "12px",
                height: "82px",
                fontSize: "12px",
                fontWeight: 600,
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div style={{ fontSize: "20px", marginBottom: "4px" }}>
                {cat.icon}
              </div>
              {cat.name}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <p style={{ color: "#666" }}>Загрузка товаров...</p>
      ) : shownProducts.length === 0 ? (
        <p style={{ color: "#666" }}>
          {activeTab === "favorites"
            ? "Избранных товаров пока нет."
            : "Ничего не найдено."}
        </p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap: "12px",
          }}
        >
          {shownProducts.map((p) => (
            <a
              key={p.id}
              href={`/product/${p.id}`}
              style={{
                background: "#fff",
                borderRadius: "14px",
                overflow: "hidden",
                textDecoration: "none",
                color: "#111",
                boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
                border: "1px solid #eee",
                display: "block",
              }}
            >
              <div
                style={{
                  height: "150px",
                  background: "#eee",
                  position: "relative",
                }}
              >
                {p.images?.[0] ? (
                  <img
                    src={p.images[0]}
                    alt={p.title ?? ""}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      display: "flex",
                      height: "100%",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#777",
                      fontSize: "14px",
                    }}
                  >
                    Нет фото
                  </div>
                )}

                <button
                  onClick={(e) => {
                    e.preventDefault();
                    toggleFavorite(p.id);
                  }}
                  style={{
                    position: "absolute",
                    top: "8px",
                    right: "8px",
                    border: "none",
                    background: "#fff",
                    borderRadius: "999px",
                    width: "32px",
                    height: "32px",
                    fontSize: "16px",
                    cursor: "pointer",
                    boxShadow: "0 2px 6px rgba(0,0,0,0.12)",
                  }}
                >
                  {favorites.includes(p.id) ? "❤️" : "🤍"}
                </button>
              </div>

              <div style={{ padding: "10px" }}>
                <div
                  style={{
                    fontWeight: "bold",
                    fontSize: "15px",
                    lineHeight: 1.2,
                    marginBottom: "6px",
                    minHeight: "36px",
                  }}
                >
                  {p.title}
                </div>

                <div
                  style={{
                    fontSize: "13px",
                    color: "#666",
                    minHeight: "32px",
                    marginBottom: "6px",
                  }}
                >
                  {p.description}
                </div>

                <div
                  style={{
                    fontSize: "18px",
                    fontWeight: "bold",
                    marginBottom: "4px",
                  }}
                >
                  {p.price}
                </div>

                <div
                  style={{
                    fontSize: "12px",
                    color: "#777",
                    marginBottom: "8px",
                  }}
                >
                  {p.category}
                </div>

                <div
                  style={{
                    background: "#25D366",
                    color: "#fff",
                    textAlign: "center",
                    padding: "9px",
                    borderRadius: "10px",
                    fontWeight: "bold",
                    fontSize: "14px",
                  }}
                >
                  WhatsApp
                </div>
              </div>
            </a>
          ))}
        </div>
      )}

      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          background: "#fff",
          borderTop: "1px solid #ddd",
          display: "flex",
          justifyContent: "space-around",
          padding: "12px 10px",
        }}
      >
        <button
          onClick={() => setActiveTab("home")}
          style={{
            border: "none",
            background: "transparent",
            fontWeight: activeTab === "home" ? "bold" : 500,
            fontSize: "16px",
            cursor: "pointer",
          }}
        >
          🏠 Главная
        </button>

        <button
          onClick={() => setActiveTab("favorites")}
          style={{
            border: "none",
            background: "transparent",
            fontWeight: activeTab === "favorites" ? "bold" : 500,
            fontSize: "16px",
            cursor: "pointer",
          }}
        >
          ❤️ Избранное
        </button>
      </div>
    </main>
  );
}