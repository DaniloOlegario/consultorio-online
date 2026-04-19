import { type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import logoImg from "../assets/logo.jpeg";

interface LayoutProps {
  userNome: string;
  userTipo: string;
  children: ReactNode;
}

const Layout = ({ userNome, userTipo, children }: LayoutProps) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div
      style={{
        backgroundColor: "#000",
        minHeight: "100vh",
        color: "#fff",
        fontFamily: "sans-serif",
      }}
    >
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "30px 60px",
          backgroundColor: "#000",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <img
            src={logoImg}
            alt="Logo"
            style={{ width: "50px", opacity: 0.8 }}
          />
          <div style={{ textAlign: "left" }}>
            <h1
              style={{
                margin: 0,
                fontSize: "28px",
                fontWeight: "400",
                letterSpacing: "1px",
                fontFamily: "'Playfair Display', serif", // Restaurado
              }}
            >
              Bem-vindo(a), {userNome}{" "}
              <span
                style={{
                  fontSize: "10px",
                  verticalAlign: "middle",
                  border: "1px solid #c5a059",
                  padding: "2px 6px",
                  borderRadius: "10px",
                  color: "#c5a059",
                  marginLeft: "10px",
                }}
              >
                {userTipo}
              </span>
            </h1>
            <p
              style={{
                margin: "5px 0 0 0",
                fontSize: "10px",
                color: "#4A4A4A",
                letterSpacing: "3px", // Restaurado
              }}
            >
              SISTEMA DE GESTÃO ATIVA
            </p>
          </div>
        </div>

        <nav>
          <button
            onClick={handleLogout}
            style={{
              background: "none",
              border: "1px solid #ff0000",
              color: "#ff0000",
              padding: "12px 25px",
              fontSize: "12px",
              fontWeight: "bold",
              cursor: "pointer",
              letterSpacing: "2px", // Restaurado
              textTransform: "uppercase", // Restaurado
            }}
          >
            SAIR
          </button>
        </nav>
      </header>

      <main>{children}</main>

      <footer
        style={{
          textAlign: "center",
          padding: "40px",
          fontSize: "8px",
          color: "#1a1a1a",
          letterSpacing: "2px",
        }}
      >
        © 2026 TI INFRASTRUCTURE SYSTEM - MASTER ACCESS [cite: 2026-01-25]
      </footer>
    </div>
  );
};

export default Layout;
