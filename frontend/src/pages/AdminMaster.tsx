import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import logoImg from "../assets/logo.jpeg";

const AdminMaster = () => {
  const navigate = useNavigate();
  const [usuarios, setUsuarios] = useState<any[]>([]);

  const carregarUsuarios = async () => {
    try {
      const token = localStorage.getItem("token");
      const userRaw = localStorage.getItem("user");

      // --- PROTEÇÃO DE ROTA (Obrigatório para Admin) ---
      if (!token || !userRaw) {
        navigate("/login");
        return;
      }

      const userLogado = JSON.parse(userRaw);
      const cargo = userLogado.tipo.toUpperCase();

      // Somente TI ou MASTER entram aqui
      if (cargo !== "TI" && cargo !== "MASTER") {
        navigate(cargo === "NUTRI" ? "/nutridashboard" : "/area-do-paciente");
        return;
      }

      const response = await api.get("/admin/ti/usuarios", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsuarios(response.data);
    } catch (err: any) {
      console.error("Erro ao carregar usuários:", err);
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate("/login");
      }
    }
  };

  useEffect(() => {
    carregarUsuarios();
  }, [navigate]);

  const handleResetSenha = async (id: number) => {
    if (
      window.confirm(
        "Deseja resetar a senha deste usuário para o padrão '123456'?",
      )
    ) {
      try {
        const token = localStorage.getItem("token");
        await api.patch(
          `/admin/ti/usuarios/${id}/reset-password`,
          {},
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        alert("Senha resetada com sucesso!");
      } catch (err) {
        alert("Erro ao processar reset de senha.");
      }
    }
  };

  const handleEditarEmail = async (id: number, emailAtual: string) => {
    const novoEmail = window.prompt(
      "Digite o novo e-mail para este usuário:",
      emailAtual,
    );
    if (novoEmail && novoEmail !== emailAtual) {
      try {
        const token = localStorage.getItem("token");
        await api.patch(
          `/admin/ti/usuarios/${id}/atualizar`,
          { email: novoEmail },
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        alert("E-mail atualizado com sucesso!");
        carregarUsuarios();
      } catch (err) {
        alert("Erro ao atualizar e-mail.");
      }
    }
  };

  const handleExcluir = async (id: number) => {
    if (window.confirm("ATENÇÃO: Esta ação é irreversível. Excluir usuário?")) {
      try {
        const token = localStorage.getItem("token");
        await api.delete(`/admin/usuarios/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        carregarUsuarios();
      } catch (err) {
        alert("Erro ao excluir usuário.");
      }
    }
  };

  // --- SEUS ESTILOS ORIGINAIS ---
  const btnResetStyle = {
    background: "transparent",
    border: "1px solid #c5a059",
    color: "#c5a059",
    fontSize: "10px",
    padding: "6px 12px",
    letterSpacing: "1px",
    cursor: "pointer",
    borderRadius: "2px",
    marginRight: "10px",
    transition: "0.3s",
    fontWeight: "bold" as const,
  };

  const btnExcluirStyle = {
    background: "transparent",
    border: "1px solid #ff4d4d",
    color: "#ff4d4d",
    fontSize: "10px",
    padding: "6px 12px",
    letterSpacing: "1px",
    cursor: "pointer",
    borderRadius: "2px",
    transition: "0.3s",
    fontWeight: "bold" as const,
  };

  const btnEditarStyle = {
    ...btnResetStyle,
    borderColor: "#4a90e2",
    color: "#4a90e2",
  };

  return (
    <div
      style={{
        backgroundColor: "#000",
        minHeight: "100vh",
        color: "#fff",
        padding: "60px",
      }}
    >
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "80px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <img src={logoImg} alt="Logo" style={{ width: "40px" }} />
          <h1
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: "24px",
              fontWeight: "300",
              letterSpacing: "3px",
            }}
          >
            TI CONSULTÓRIO
          </h1>
        </div>
        <button
          onClick={() => {
            localStorage.clear();
            navigate("/");
          }}
          style={{
            background: "none",
            border: "1px solid #ff4d4d",
            color: "#ff4d4d",
            padding: "8px 25px",
            cursor: "pointer",
            borderRadius: "4px",
            fontSize: "11px",
            letterSpacing: "2px",
          }}
        >
          SAIR DO SISTEMA
        </button>
      </header>

      <div style={{ display: "flex", gap: "40px" }}>
        {/* LADO ESQUERDO: HEALTH CHECK */}
        <div
          style={{
            flex: "1",
            border: "1px solid #1a1a1a",
            padding: "30px",
            borderRadius: "4px",
            height: "fit-content",
          }}
        >
          <h3
            style={{
              fontSize: "10px",
              color: "#4A4A4A",
              letterSpacing: "2px",
              marginBottom: "25px",
            }}
          >
            HEALTH CHECK
          </h3>
          <p
            style={{ color: "#28a745", fontSize: "14px", marginBottom: "8px" }}
          >
            ● BACKEND ONLINE
          </p>
          <p
            style={{ color: "#28a745", fontSize: "14px", marginBottom: "20px" }}
          >
            ● DATABASE CONNECTED
          </p>
          <small style={{ color: "#333", display: "block" }}>
            FastAPI / SQLite (Dev Mode)
          </small>
        </div>

        {/* LADO DIREITO: TABELA */}
        <div
          style={{
            flex: "3",
            border: "1px solid #1a1a1a",
            padding: "40px",
            borderRadius: "4px",
          }}
        >
          <h3
            style={{
              fontSize: "10px",
              color: "#4A4A4A",
              letterSpacing: "2px",
              marginBottom: "40px",
            }}
          >
            CONTROLE DE ACESSOS
          </h3>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr
                style={{
                  textAlign: "left",
                  borderBottom: "1px solid #1a1a1a",
                  color: "#4A4A4A",
                  fontSize: "11px",
                }}
              >
                <th style={{ paddingBottom: "20px" }}>USUÁRIO</th>
                <th style={{ paddingBottom: "20px" }}>TIPO</th>
                <th style={{ paddingBottom: "20px", textAlign: "right" }}>
                  Ação
                </th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((user) => {
                const userType = user.tipo?.toLowerCase();
                const isAdmin = userType === "ti" || userType === "nutri";
                return (
                  <tr
                    key={user.id}
                    style={{ borderBottom: "1px solid #0a0a0a" }}
                  >
                    <td
                      style={{
                        padding: "25px 0",
                        fontSize: "13px",
                        color: "#ccc",
                      }}
                    >
                      {user.email}
                    </td>
                    <td>
                      <span
                        style={{
                          fontSize: "9px",
                          padding: "3px 10px",
                          border: "1px solid #1a1a1a",
                          color: isAdmin ? "#c5a059" : "#555",
                          letterSpacing: "1px",
                        }}
                      >
                        {user.tipo?.toUpperCase()}
                      </span>
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <button
                        onClick={() => handleResetSenha(user.id)}
                        style={btnResetStyle}
                      >
                        RESETAR SENHA
                      </button>
                      {isAdmin ? (
                        <button
                          onClick={() => handleEditarEmail(user.id, user.email)}
                          style={btnEditarStyle}
                        >
                          ALTERAR E-MAIL
                        </button>
                      ) : (
                        <button
                          onClick={() => handleExcluir(user.id)}
                          style={btnExcluirStyle}
                        >
                          EXCLUIR
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminMaster;
