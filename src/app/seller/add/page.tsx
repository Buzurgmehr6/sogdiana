"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type SellerProfile = {
  id: string;
  full_name: string | null;
  whatsapp: string | null;
  is_verified: boolean;
};

export default function SellerAddPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Мото");
  const [whatsapp, setWhatsapp] = useState("");
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    checkSellerVerification();
  }, []);

  async function checkSellerVerification() {
    setChecking(true);

    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;

    if (!user) {
      setChecking(false);
      alert("Сначала войди как продавец");
      window.location.href = "/auth";
      return;
    }

    const { data, error } = await supabase
      .from("seller_profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    setChecking(false);

    if (error) {
      console.log(error);
      alert("Профиль продавца не найден");
      return;
    }

    const profile = data as SellerProfile;
    setVerified(profile.is_verified);

    if (profile.whatsapp) {
      setWhatsapp(profile.whatsapp);
    }
  }

  async function handleUploadImages(files: FileList) {
    const fileArray = Array.from(files);

    if (imageUrls.length + fileArray.length > 10) {
      alert("Можно загрузить максимум 10 фото");
      return;
    }

    setUploading(true);

    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;

    if (!user) {
      setUploading(false);
      alert("Сначала войди");
      return;
    }

    const uploadedUrls: string[] = [];

    for (const file of fileArray) {
      const fileExt = file.name.split(".").pop();
      const fileName = `${user.id}-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("products")
        .upload(fileName, file, {
          upsert: true,
        });

      if (uploadError) {
        console.log(uploadError);
        alert("Ошибка загрузки одного из фото");
        continue;
      }

      const { data } = supabase.storage.from("products").getPublicUrl(fileName);
      uploadedUrls.push(data.publicUrl);
    }

    setImageUrls((prev) => [...prev, ...uploadedUrls]);
    setUploading(false);
  }

  function removeImage(index: number) {
    setImageUrls((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleAddProduct() {
    if (!verified) {
      alert("Ты ещё не проверен модератором");
      return;
    }

    if (!title || !price || !category || !whatsapp) {
      alert("Заполни обязательные поля");
      return;
    }

    setLoading(true);

    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;

    if (!user) {
      setLoading(false);
      alert("Сначала войди как продавец");
      return;
    }

    const { error } = await supabase.from("products").insert({
      seller_id: user.id,
      title,
      description,
      price: Number(price),
      category,
      whatsapp,
      images: imageUrls,
      is_published: true,
    });

    setLoading(false);

    if (error) {
      console.log(error);
      alert("Ошибка при добавлении товара");
      return;
    }

    alert("Товар добавлен");

    setTitle("");
    setDescription("");
    setPrice("");
    setCategory("Мото");
    setImageUrls([]);
  }

  if (checking) {
    return (
      <main style={pageStyle}>
        <div style={cardStyle}>Проверка продавца...</div>
      </main>
    );
  }

  if (!verified) {
    return (
      <main style={pageStyle}>
        <div style={cardStyle}>
          <h1 style={{ fontSize: "28px", marginBottom: "14px" }}>
            Продавец не подтверждён
          </h1>
          <p style={{ fontSize: "16px", color: "#555" }}>
            Ты зарегистрирован, но ещё не прошёл проверку модератором.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main style={pageStyle}>
      <div style={cardStyle}>
        <h1 style={{ fontSize: "28px", marginBottom: "18px" }}>Добавить товар</h1>

        <input
          placeholder="Название товара"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={inputStyle}
        />

        <textarea
          placeholder="Описание"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          style={{ ...inputStyle, minHeight: "90px" }}
        />

        <input
          placeholder="Цена"
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          style={inputStyle}
        />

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

        <input
          placeholder="WhatsApp"
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
          style={inputStyle}
        />

        <div style={{ marginBottom: "14px" }}>
          <label style={labelStyle}>Фото товара (до 10 фото)</label>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                handleUploadImages(e.target.files);
              }
            }}
          />
          {uploading && <p style={{ color: "#555" }}>Загрузка фото...</p>}
        </div>

        {imageUrls.length > 0 && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: "10px",
              marginBottom: "16px",
            }}
          >
            {imageUrls.map((url, index) => (
              <div
                key={index}
                style={{
                  border: "1px solid #ddd",
                  borderRadius: "12px",
                  overflow: "hidden",
                  background: "#fafafa",
                  position: "relative",
                }}
              >
                <img
                  src={url}
                  alt={`preview-${index}`}
                  style={{
                    width: "100%",
                    height: "140px",
                    objectFit: "cover",
                    display: "block",
                  }}
                />
                <button
                  onClick={() => removeImage(index)}
                  style={{
                    position: "absolute",
                    top: "8px",
                    right: "8px",
                    background: "#dc2626",
                    color: "#fff",
                    border: "none",
                    borderRadius: "999px",
                    width: "28px",
                    height: "28px",
                    cursor: "pointer",
                    fontWeight: "bold",
                  }}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        <button onClick={handleAddProduct} style={buttonStyle}>
          {loading ? "Сохраняется..." : "Добавить товар"}
        </button>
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

const cardStyle: React.CSSProperties = {
  maxWidth: "520px",
  margin: "0 auto",
  background: "#fff",
  borderRadius: "16px",
  padding: "20px",
  boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "12px 14px",
  borderRadius: "12px",
  border: "1px solid #d1d5db",
  marginBottom: "12px",
  fontSize: "15px",
  boxSizing: "border-box",
};

const buttonStyle: React.CSSProperties = {
  width: "100%",
  padding: "12px",
  borderRadius: "12px",
  border: "none",
  background: "#16a34a",
  color: "#fff",
  fontWeight: "bold",
  fontSize: "16px",
  cursor: "pointer",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  marginBottom: "6px",
  fontWeight: 600,
};