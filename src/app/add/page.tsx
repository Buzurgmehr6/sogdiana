"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function AddProductPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Мото");
  const [sellerName, setSellerName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleAddProduct() {
    if (!title || !price || !category || !sellerName || !whatsapp) {
      alert("Заполни обязательные поля");
      return;
    }

    setLoading(true);

    const { error } = await supabase.from("products").insert({
      title,
      description,
      price: Number(price),
      category,
      seller_name: sellerName,
      whatsapp,
      images: imageUrl ? [imageUrl] : [],
    });

    setLoading(false);

    if (error) {
      console.error(error);
      alert("Ошибка при добавлении товара");
      return;
    }

    alert("Товар успешно добавлен");

    setTitle("");
    setDescription("");
    setPrice("");
    setCategory("Мото");
    setSellerName("");
    setWhatsapp("");
    setImageUrl("");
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
          maxWidth: "520px",
          margin: "0 auto",
          background: "#fff",
          borderRadius: "16px",
          padding: "20px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
        }}
      >
        <h1
          style={{
            fontSize: "28px",
            fontWeight: "bold",
            marginBottom: "18px",
          }}
        >
          Добавить товар
        </h1>

        <label style={{ display: "block", marginBottom: "6px", fontWeight: 600 }}>
          Название товара
        </label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Например: KEWS NB300"
          style={inputStyle}
        />

        <label style={{ display: "block", marginBottom: "6px", fontWeight: 600 }}>
          Описание
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Кратко опиши товар"
          style={{ ...inputStyle, minHeight: "90px", resize: "vertical" }}
        />

        <label style={{ display: "block", marginBottom: "6px", fontWeight: 600 }}>
          Цена
        </label>
        <input
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="Например: 3500"
          type="number"
          style={inputStyle}
        />

        <label style={{ display: "block", marginBottom: "6px", fontWeight: 600 }}>
          Категория
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          style={inputStyle}
        >
          <option value="Мото">Мото</option>
          <option value="Солнце">Солнце</option>
          <option value="Строй">Строй</option>
          <option value="Электро">Электро</option>
          <option value="Оборуд">Оборуд</option>
          <option value="Запч">Запч</option>
          <option value="Двери">Двери</option>
        </select>

        <label style={{ display: "block", marginBottom: "6px", fontWeight: 600 }}>
          Имя продавца
        </label>
        <input
          value={sellerName}
          onChange={(e) => setSellerName(e.target.value)}
          placeholder="Например: Buzurgmehr"
          style={inputStyle}
        />

        <label style={{ display: "block", marginBottom: "6px", fontWeight: 600 }}>
          WhatsApp
        </label>
        <input
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
          placeholder="992XXXXXXXXX"
          style={inputStyle}
        />

        <label style={{ display: "block", marginBottom: "6px", fontWeight: 600 }}>
          Ссылка на фото
        </label>
        <input
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://site.com/photo.jpg"
          style={inputStyle}
        />

        {imageUrl && (
          <div
            style={{
              marginTop: "10px",
              marginBottom: "16px",
              border: "1px solid #ddd",
              borderRadius: "12px",
              overflow: "hidden",
              background: "#fafafa",
            }}
          >
            <img
              src={imageUrl}
              alt="preview"
              style={{
                width: "100%",
                maxHeight: "220px",
                objectFit: "cover",
                display: "block",
              }}
            />
          </div>
        )}

        <button
          onClick={handleAddProduct}
          disabled={loading}
          style={{
            width: "100%",
            background: loading ? "#9ca3af" : "#16a34a",
            color: "#fff",
            border: "none",
            borderRadius: "12px",
            padding: "14px",
            fontSize: "16px",
            fontWeight: "bold",
            cursor: "pointer",
            marginTop: "10px",
          }}
        >
          {loading ? "Сохраняется..." : "Добавить товар"}
        </button>
      </div>
    </main>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "12px 14px",
  borderRadius: "12px",
  border: "1px solid #d1d5db",
  marginBottom: "14px",
  fontSize: "15px",
  outline: "none",
  boxSizing: "border-box",
};