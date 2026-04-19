import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import logoImg from "../assets/logo.jpeg";

const Login: React.FC = () => {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.post("/auth/login", { email, senha });

      if (response.status === 200) {
        const { access_token, user } = response.data;

        localStorage.setItem("token", access_token);
        localStorage.setItem("user", JSON.stringify(user));
        localStorage.setItem("user_id", user.id.toString());
        localStorage.setItem("user_nome", user.nome);

        const cargo = user.tipo ? user.tipo.toUpperCase().trim() : "";
        console.log("Login realizado como:", cargo);

        if (cargo === "TI" || cargo === "MASTER") {
          navigate("/admin-master");
        } else if (cargo === "NUTRI") {
          navigate("/nutridashboard");
        } else {
          navigate("/area-do-paciente");
        }
      }
    } catch (error: any) {
      console.error("Erro no login:", error.response?.data);
      alert("Acesso negado: Verifique suas credenciais.");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: "100%",
    background: "transparent",
    border: "none",
    borderBottom: "1px solid #1a1a1a",
    color: "white",
    padding: "10px 0",
    outline: "none",
    fontSize: "14px",
    borderRadius: "0",
  };

  return (
    <div
      style={{
        backgroundColor: "black",
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "400px",
          padding: "60px 40px",
          backgroundColor: "#050505",
          border: "1px solid #111",
          borderRadius: "4px",
          textAlign: "center",
        }}
      >
        <img
          src={logoImg}
          alt="Logo"
          style={{ width: "140px", marginBottom: "20px" }}
        />
        <h1
          style={{
            color: "white",
            fontSize: "24px",
            letterSpacing: "5px",
            textTransform: "uppercase",
            fontFamily: "'Playfair Display', serif",
          }}
        >
          Tamires Prado
        </h1>
        <p
          style={{
            color: "#c5a059",
            fontSize: "9px",
            letterSpacing: "6px",
            marginBottom: "60px",
          }}
        >
          NUTRICIONISTA
        </p>

        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: "35px", textAlign: "left" }}>
            <label
              htmlFor="email" // Liga ao ID do input abaixo
              style={{
                color: "#4A4A4A",
                fontSize: "9px",
                letterSpacing: "2px",
              }}
            >
              E-MAIL
            </label>
            <input
              id="email" // ID para acessibilidade
              name="email" // Name para o Autofill do navegador
              type="email"
              autoComplete="email"
              style={inputStyle}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div style={{ marginBottom: "35px", textAlign: "left" }}>
            <label
              htmlFor="password" // Liga ao ID do input abaixo
              style={{
                color: "#4A4A4A",
                fontSize: "9px",
                letterSpacing: "2px",
              }}
            >
              SENHA
            </label>
            <input
              id="password" // ID para acessibilidade
              name="password" // Name para o Autofill do navegador
              type="password"
              autoComplete="current-password"
              style={inputStyle}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            style={{
              background: "transparent",
              border: "1px solid #c5a059",
              color: "#c5a059",
              padding: "16px",
              width: "100%",
              letterSpacing: "3px",
              cursor: "pointer",
              fontSize: "12px",
              fontWeight: "bold",
            }}
          >
            {loading ? "CARREGANDO..." : "ACESSAR PAINEL"}
          </button>
        </form>

        <div style={{ marginTop: "40px" }}>
          <p
            style={{ color: "#4A4A4A", fontSize: "10px", letterSpacing: "1px" }}
          >
            NOVO PACIENTE?
            <span
              onClick={() =>
                window.open("https://wa.me/5511999999999", "_blank")
              }
              style={{
                color: "#c5a059",
                cursor: "pointer",
                marginLeft: "10px",
                fontWeight: "bold",
              }}
            >
              AGENDAR CONSULTA
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;