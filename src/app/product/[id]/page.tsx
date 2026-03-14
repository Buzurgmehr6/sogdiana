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

export default function ProductDetailsPage({
  params,
}: {
  params: { id: string };
}) {
  const productId = Number(params.id);

  const [product, setProduct] = useState<Product | null>(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProduct();
  }, []);

  async function loadProduct() {
    setLoading(true);

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", productId)
      .eq("is_published", true)
      .single();

    setLoading(false);

    if (error) {
      console.log(error);
      return;
    }

    const loadedProduct = data as Product;
    setProduct(loadedProduct);

    if (loadedProduct.images && loadedProduct.images.length > 0) {
      setSelectedImage(loadedProduct.images[0]);
    }
  }

  if (loading) {
    return (
      <main style={pageStyle}>
        <div style={cardStyle}>Загрузка товара...</div>
      </main>
    );
  }

  if (!product) {
    return (
      <main style={pageStyle}>
        <div style={cardStyle}>Товар не найден.</div>
      </main>
    );
  }

  return (
    <main style={pageStyle}>
      <div style={containerStyle}>
        <a href="/" style={backLinkStyle}>
          ← Назад
        </a>

        <div style={galleryWrapperStyle}>
          <div style={mainImageBoxStyle}>
            {selectedImage ? (
              <img
                src={selectedImage}
                alt={product.title ?? ""}
                style={mainImageStyle}
              />
            ) : (
              <div style={noImageStyle}>Нет фото</div>
            )}
          </div>

          {product.images && product.images.length > 0 && (
            <div style={thumbGridStyle}>
              {product.images.map((img, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(img)}
                  style={{
                    ...thumbButtonStyle,
                    border:
                      selectedImage === img
                        ? "2px solid #2563eb"
                        : "1px solid #ddd",
                  }}
                >
                  <img
                    src={img}
                    alt={`thumb-${index}`}
                    style={thumbImageStyle}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div style={infoCardStyle}>
          <h1 style={titleStyle}>{product.title}</h1>

          <div style={priceStyle}>{product.price}</div>

          <div style={metaStyle}>Категория: {product.category || "-"}</div>

          <div style={descriptionTitleStyle}>Описание</div>
          <p style={descriptionStyle}>{product.description || "Нет описания"}</p>

          {product.whatsapp && (
            <a
              href={`https://wa.me/${product.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              style={whatsappButtonStyle}
            >
              Связаться в WhatsApp
            </a>
          )}
        </div>
      </div>
    </main>
  );
}

const pageStyle: React.CSSProperties = {
  minHeight: "100vh",
  background: "#f5f5f5",
  padding: "16px",
  fontFamily: "Arial, sans-serif",
};

const containerStyle: React.CSSProperties = {
  maxWidth: "800px",
  margin: "0 auto",
};

const backLinkStyle: React.CSSProperties = {
  display: "inline-block",
  marginBottom: "14px",
  textDecoration: "none",
  color: "#2563eb",
  fontWeight: "bold",
};

const cardStyle: React.CSSProperties = {
  maxWidth: "700px",
  margin: "0 auto",
  background: "#fff",
  borderRadius: "16px",
  padding: "20px",
  boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
};

const galleryWrapperStyle: React.CSSProperties = {
  background: "#fff",
  borderRadius: "16px",
  padding: "14px",
  boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
  marginBottom: "14px",
};

const mainImageBoxStyle: React.CSSProperties = {
  width: "100%",
  height: "360px",
  background: "#eee",
  borderRadius: "14px",
  overflow: "hidden",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  marginBottom: "12px",
};

const mainImageStyle: React.CSSProperties = {
  width: "100%",
  height: "100%",
  objectFit: "cover",
};

const noImageStyle: React.CSSProperties = {
  color: "#777",
  fontSize: "16px",
};

const thumbGridStyle: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(4, 1fr)",
  gap: "8px",
};

const thumbButtonStyle: React.CSSProperties = {
  background: "#fff",
  borderRadius: "10px",
  overflow: "hidden",
  padding: 0,
  cursor: "pointer",
};

const thumbImageStyle: React.CSSProperties = {
  width: "100%",
  height: "80px",
  objectFit: "cover",
  display: "block",
};

const infoCardStyle: React.CSSProperties = {
  background: "#fff",
  borderRadius: "16px",
  padding: "18px",
  boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
};

const titleStyle: React.CSSProperties = {
  fontSize: "28px",
  fontWeight: "bold",
  marginBottom: "12px",
};

const priceStyle: React.CSSProperties = {
  fontSize: "30px",
  fontWeight: "bold",
  marginBottom: "10px",
};

const metaStyle: React.CSSProperties = {
  fontSize: "15px",
  color: "#555",
  marginBottom: "16px",
};

const descriptionTitleStyle: React.CSSProperties = {
  fontSize: "18px",
  fontWeight: "bold",
  marginBottom: "8px",
};

const descriptionStyle: React.CSSProperties = {
  fontSize: "15px",
  color: "#444",
  lineHeight: 1.5,
  marginBottom: "18px",
};

const whatsappButtonStyle: React.CSSProperties = {
  display: "block",
  width: "100%",
  textAlign: "center",
  background: "#25D366",
  color: "#fff",
  padding: "14px",
  borderRadius: "12px",
  textDecoration: "none",
  fontWeight: "bold",
  fontSize: "16px",
};