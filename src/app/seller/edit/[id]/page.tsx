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
  images: string[] | null;
};

export default function EditProductPage({
  params,
}: {
  params: { id: string };
}) {
  const productId = Number(params.id);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Мото");
  const [whatsapp, setWhatsapp] = useState("");
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    loadProduct();
  }, []);

  async function loadProduct() {
    setPageLoading(true);

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", productId)
      .single();

    setPageLoading(false);

    if (error) {
      console.log(error);
      alert("Ошибка загрузки товара");
      return;
    }

    const product = data as Product;

    setTitle(product.title ?? "");
    setDescription(product.description ?? "");
    setPrice(product.price ? String(product.price) : "");
    setCategory(product.category ?? "Мото");
    setWhatsapp(product.whatsapp ?? "");
    setImageUrls(product.images ?? []);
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

  async function handleUpdateProduct() {
    setLoading(true);

    const { error } = await supabase
      .from("products")
      .update({
        title,
        description,
        price: Number(price),
        category,
        whatsapp,
        images: imageUrls,
      })
      .eq("id", productId);

    setLoading(false);

    if (error) {
      console.log(error);
      alert("Ошибка обновления товара");
      return;
    }

    alert("Товар обновлён");
    window.location.href = "/seller/products";
  }

  if (pageLoading) {
    return (
      <main style={pageStyle}>
        <div style={cardStyle}>Загрузка...</div>
      </main>
    );
  }

  return (
    <main style={pageStyle}>
      <div style={cardStyle}>
        <h1 style={{ fontSize: "28px", marginBottom: "18px" }}>
          Редактировать товар
        </h1>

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

        <button onClick={handleUpdateProduct} style={buttonStyle}>
          {loading ? "Сохраняется..." : "Сохранить изменения"}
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
  background: "#2563eb",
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