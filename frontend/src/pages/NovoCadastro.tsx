import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import Layout from "../components/Layout";
import logoImg from "../assets/logo.jpeg";

const NovoCadastro = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    telefone: "",
    objetivo: "",
  });

  useEffect(() => {
    const userRaw = localStorage.getItem("user");
    if (!userRaw) { navigate("/login"); return; }
    const user = JSON.parse(userRaw);
    const cargo = user.tipo?.toUpperCase();
    if (cargo !== "NUTRI" && cargo !== "TI" && cargo !== "MASTER") {
      navigate("/area-do-paciente");
    }
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      await api.post("/pacientes/cadastrar", formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Paciente cadastrado com sucesso!");
      navigate("/nutridashboard");
    } catch (error) {
      alert("Erro ao realizar cadastro.");
    }
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    background: "transparent",
    border: "none",
    borderBottom: "1px solid #1a1a1a",
    color: "#fff",
    padding: "8px 0", // Reduzido de 12px para 8px
    outline: "none",
    fontSize: "13px", // Reduzido levemente
    marginBottom: "20px", // Reduzido de 30px para 20px
  };

  const labelStyle: React.CSSProperties = {
    fontSize: "9px", // Reduzido de 10px para 9px
    color: "#444",
    letterSpacing: "2px",
    textTransform: "uppercase",
    display: "block",
  };

  return (
    <Layout userNome="Dra. Tamires Prado" userTipo="NUTRI">
      <div style={{ backgroundColor: "#000", minHeight: "calc(100vh - 64px)", padding: "20px" }}>
        <div style={{ maxWidth: "550px", margin: "0 auto" }}>
          
          <button 
            onClick={() => navigate("/nutridashboard")}
            style={{ 
              background: "none", 
              border: "none", 
              color: "#444", 
              fontSize: "9px", 
              letterSpacing: "1px", 
              cursor: "pointer", 
              marginBottom: "15px", // Reduzido de 30px para 15px
              display: "flex",
              alignItems: "center",
              gap: "5px"
            }}
          >
            ← VOLTAR
          </button>

          <div style={{ textAlign: "center", marginBottom: "25px" }}> {/* Reduzido de 50px para 25px */}
            <img src={logoImg} alt="Logo" style={{ width: "45px", marginBottom: "10px", opacity: 0.7 }} />
            <h2 style={{ fontFamily: "'Playfair Display', serif", color: "#fff", fontWeight: "300", fontSize: "22px", margin: 0 }}>
              Novo Cadastro
            </h2>
            <p style={{ color: "#c5a059", fontSize: "9px", letterSpacing: "2px", marginTop: "5px" }}>
              REGISTRO EXCLUSIVO
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ background: "#050505", padding: "25px 40px", border: "1px solid #1a1a1a" }}>
            <label style={labelStyle}>Nome Completo</label>
            <input type="text" style={inputStyle} value={formData.nome} onChange={(e) => setFormData({ ...formData, nome: e.target.value })} required />

            <label style={labelStyle}>E-mail de Acesso</label>
            <input type="email" style={inputStyle} value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />

            <label style={labelStyle}>Telefone / WhatsApp</label>
            <input type="text" style={inputStyle} value={formData.telefone} onChange={(e) => setFormData({ ...formData, telefone: e.target.value })} />

            <label style={labelStyle}>Objetivo Principal</label>
            <input type="text" style={inputStyle} value={formData.objetivo} onChange={(e) => setFormData({ ...formData, objetivo: e.target.value })} />

            <div style={{ display: "flex", gap: "15px", marginTop: "10px" }}>
              <button type="submit" style={{ backgroundColor: "#c5a059", color: "#000", border: "none", padding: "12px", cursor: "pointer", fontWeight: "bold", fontSize: "10px", letterSpacing: "1px", flex: 2 }}>
                FINALIZAR
              </button>
              <button type="button" onClick={() => navigate("/nutridashboard")} style={{ backgroundColor: "transparent", color: "#444", border: "1px solid #1a1a1a", padding: "12px", cursor: "pointer", fontSize: "10px", flex: 1 }}>
                CANCELAR
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default NovoCadastro;