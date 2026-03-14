"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function AuthPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignUp() {
    if (!email || !password || !fullName || !whatsapp) {
      alert("Заполни все поля");
      return;
    }

    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      setLoading(false);
      alert(error.message);
      return;
    }

    const user = data.user;
    if (user) {
      const { error: profileError } = await supabase.from("seller_profiles").insert({
        id: user.id,
        full_name: fullName,
        whatsapp,
      });

      if (profileError) {
        console.log(profileError);
        alert("Аккаунт создан, но профиль продавца не сохранился");
      } else {
        alert("Продавец зарегистрирован");
      }
    }

    setLoading(false);
  }

  async function handleSignIn() {
    if (!email || !password) {
      alert("Введи email и пароль");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    window.location.href = "/seller/products";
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
          maxWidth: "450px",
          margin: "0 auto",
          background: "#fff",
          borderRadius: "16px",
          padding: "20px",
          boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
        }}
      >
        <h1 style={{ fontSize: "28px", marginBottom: "18px" }}>
          Вход / Регистрация продавца
        </h1>

        <input
          placeholder="Имя продавца"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          style={inputStyle}
        />

        <input
          placeholder="WhatsApp"
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
          style={inputStyle}
        />

        <input
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={inputStyle}
        />

        <input
          placeholder="Пароль"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={inputStyle}
        />

        <button onClick={handleSignUp} style={greenButton} disabled={loading}>
          {loading ? "Подожди..." : "Зарегистрироваться"}
        </button>

        <button
          onClick={handleSignIn}
          style={{ ...greenButton, background: "#2563eb", marginTop: "10px" }}
          disabled={loading}
        >
          {loading ? "Подожди..." : "Войти"}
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
  marginBottom: "12px",
  fontSize: "15px",
  boxSizing: "border-box",
};

const greenButton: React.CSSProperties = {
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