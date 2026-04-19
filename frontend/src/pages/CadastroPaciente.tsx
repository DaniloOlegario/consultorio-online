import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import Layout from "../components/Layout";

const NovoCadastro = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    telefone: "",
    objetivo: "",
  });

  // --- PROTEÇÃO DE ROTA (Garantindo que só a Nutri acesse) ---
  useEffect(() => {
    const userRaw = localStorage.getItem("user");
    if (!userRaw) {
      navigate("/login");
      return;
    }
    const user = JSON.parse(userRaw);
    if (
      user.tipo.toUpperCase() !== "NUTRI" &&
      user.tipo.toUpperCase() !== "MASTER"
    ) {
      navigate("/area-do-paciente");
    }
  }, [navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      // Chamada para o back-end (que vamos estruturar)
      await api.post("/pacientes/cadastrar", formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Paciente cadastrado com sucesso!");
      navigate("/nutridashboard");
    } catch (error) {
      console.error("Erro ao cadastrar", error);
      alert("Erro ao realizar cadastro.");
    }
  };

  // --- SEUS ESTILOS PADRÃO ---
  const inputStyle = {
    width: "100%",
    background: "transparent",
    border: "none",
    borderBottom: "1px solid #333",
    color: "#fff",
    padding: "10px 0",
    outline: "none",
    fontSize: "14px",
    marginBottom: "30px",
  };

  const labelStyle = {
    fontSize: "10px",
    color: "#444",
    letterSpacing: "2px",
    display: "block",
    marginBottom: "5px",
  };

  return (
    <Layout userNome="Dra. Tamires Prado" userTipo="NUTRI">
      <div style={{ maxWidth: "600px", margin: "0 auto", paddingTop: "40px" }}>
        <h2
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "28px",
            marginBottom: "40px",
            fontWeight: "300",
            color: "#fff",
          }}
        >
          Novo Cadastro
        </h2>

        <form onSubmit={handleSubmit}>
          <div className="row">
            <div className="col-md-12">
              <label style={labelStyle}>NOME COMPLETO</label>
              <input
                type="text"
                name="nome"
                style={inputStyle}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-6">
              <label style={labelStyle}>E-MAIL</label>
              <input
                type="email"
                name="email"
                style={inputStyle}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-6">
              <label style={labelStyle}>TELEFONE</label>
              <input
                type="text"
                name="telefone"
                style={inputStyle}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-12">
              <label style={labelStyle}>OBJETIVO DA CONSULTA</label>
              <input
                type="text"
                name="objetivo"
                style={inputStyle}
                onChange={handleChange}
              />
            </div>
          </div>

          <button
            type="submit"
            style={{
              marginTop: "20px",
              padding: "12px 40px",
              backgroundColor: "transparent",
              color: "#c5a059",
              border: "1px solid #c5a059",
              borderRadius: "4px",
              fontSize: "12px",
              letterSpacing: "2px",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            FINALIZAR CADASTRO
          </button>
        </form>
      </div>
    </Layout>
  );
};

export default NovoCadastro;
