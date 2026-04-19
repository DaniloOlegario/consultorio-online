import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import Layout from "../components/Layout";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const AreaPaciente = () => {
  const navigate = useNavigate();
  const [nome, setNome] = useState("");
  const [loading, setLoading] = useState(true);
  const [dadosGrafico, setDadosGrafico] = useState<any[]>([]);
  const [medidas, setMedidas] = useState<any>(null);
  const [dieta, setDieta] = useState("");
  const [agendamento, setAgendamento] = useState({
    data: "A definir",
    hora: "--:--",
  });

  useEffect(() => {
    const carregarDados = async () => {
      try {
        const token = localStorage.getItem("token");
        const userId = localStorage.getItem("user_id");

        if (!token || !userId) { navigate("/login"); return; }

        const res = await api.get(`/paciente/dados/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        console.log("DADOS QUE CHEGARAM DO BACKEND:", res.data);
        
        const resGrafico = await api.get(`/paciente/${userId}/grafico-evolucao`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setNome(res.data.nome);
        setAgendamento({
          data: res.data.data_consulta || "A definir",
          hora: res.data.horario_consulta || "--:--",
        });
        setDieta(res.data.observacoes || "");
        setDadosGrafico(resGrafico.data);
        
        if (res.data.historico_completo && res.data.historico_completo.length > 0) {
          const historico = res.data.historico_completo;
          setMedidas(historico[historico.length - 1]);
        }
      } catch (error: any) {
        console.error("Erro ao carregar dados", error);
        if (error.response?.status === 401) navigate("/login");
      } finally {
        setLoading(false);
      }
    };
    carregarDados();
  }, [navigate]);

  if (loading) return (
    <div style={{ backgroundColor: "#000", minHeight: "100vh", display: "flex", justifyContent: "center", alignItems: "center", color: "#c5a059", letterSpacing: "2px" }}>
      PREPARANDO SUA JORNADA...
    </div>
  );

  return (
    <Layout userNome={nome} userTipo="PACIENTE">
      {/* Ajuste de padding para mobile (20px -> 15px) */}
      <div style={{ backgroundColor: "#000", padding: "30px 15px", minHeight: "90vh" }}>
        
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
          <h1 style={{ 
            color: "#fff", 
            fontSize: "clamp(24px, 8vw, 32px)", // Fonte diminui no celular automaticamente
            fontFamily: "'Playfair Display', serif", 
            fontWeight: "300", 
            marginBottom: "10px" 
          }}>
            Olá, {nome ? nome.split(" ")[0] : "Paciente"}
          </h1>
          <p style={{ color: "#4A4A4A", letterSpacing: "3px", fontSize: "9px", fontWeight: "bold" }}>
            SUA JORNADA EXCLUSIVA TAMIRES PRADO
          </p>
        </div>

        <div style={{ 
          maxWidth: "1000px", 
          margin: "0 auto", 
          display: "grid", 
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", // Reduzi o minmax para caber em telas menores (iPhone SE etc)
          gap: "20px" 
        }}>
          
          {/* CARD: PRÓXIMA CONSULTA */}
          <div style={{ border: "1px solid #1a1a1a", padding: "30px 20px", backgroundColor: "#050505", borderRadius: "4px", textAlign: "center" }}>
            <p style={{ color: "#4A4A4A", fontSize: "10px", letterSpacing: "2px", marginBottom: "15px" }}>PRÓXIMA CONSULTA</p>
            <h2 style={{ color: "#fff", fontWeight: "300", fontSize: "22px", marginBottom: "25px", fontFamily: "'Playfair Display', serif" }}>
              {agendamento.data} <br />
              <span style={{ fontSize: "16px", color: "#c5a059" }}>às {agendamento.hora}</span>
            </h2>
            <button
              onClick={() => window.open("https://meet.google.com/xyz-test-abc", "_blank")}
              style={{ background: "transparent", border: "1px solid #c5a059", color: "#c5a059", width: "100%", padding: "14px", cursor: "pointer", fontSize: "10px", letterSpacing: "2px" }}
            >
              ACESSAR CONSULTA ONLINE
            </button>
          </div>

          {/* CARD: EVOLUÇÃO E MEDIDAS */}
          <div style={{ border: "1px solid #1a1a1a", padding: "25px 15px", backgroundColor: "#050505", borderRadius: "4px" }}>
            <p style={{ color: "#4A4A4A", fontSize: "10px", letterSpacing: "2px", marginBottom: "20px", textAlign: "center" }}>MINHA EVOLUÇÃO</p>
            <div style={{ width: "100%", height: 180 }}> {/* Altura um pouco maior para facilitar o toque no celular */}
              <ResponsiveContainer>
                <LineChart data={dadosGrafico}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" vertical={false} />
                  <XAxis dataKey="data" stroke="#333" fontSize={8} tickLine={false} axisLine={false} />
                  <YAxis hide domain={["dataMin - 3", "dataMax + 3"]} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#000", border: "1px solid #1a1a1a", color: "#fff", fontSize: "10px" }}
                    itemStyle={{ color: "#c5a059" }}
                  />
                  <Line type="monotone" dataKey="peso" stroke="#c5a059" strokeWidth={2} dot={{ fill: "#c5a059", r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            
            {medidas && (
              <div style={{ marginTop: "15px", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "5px", borderTop: "1px solid #111", paddingTop: "15px", textAlign: "center" }}>
                <div>
                  <p style={{ color: "#4A4A4A", fontSize: "7px", margin: 0 }}>CINTURA</p>
                  <p style={{ color: "#fff", fontSize: "11px", margin: 0 }}>{medidas.cintura}cm</p>
                </div>
                <div>
                  <p style={{ color: "#4A4A4A", fontSize: "7px", margin: 0 }}>ABDÔMEN</p>
                  <p style={{ color: "#fff", fontSize: "11px", margin: 0 }}>{medidas.abdomen}cm</p>
                </div>
                <div>
                  <p style={{ color: "#4A4A4A", fontSize: "7px", margin: 0 }}>QUADRIL</p>
                  <p style={{ color: "#fff", fontSize: "11px", margin: 0 }}>{medidas.quadril}cm</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* SEÇÃO: MEU PLANO ALIMENTAR (DIETA) */}
        <div style={{ maxWidth: "1000px", margin: "25px auto 0 auto", border: "1px solid #1a1a1a", padding: "30px 20px", backgroundColor: "#050505", borderRadius: "4px" }}>
            <p style={{ color: "#c5a059", fontSize: "10px", letterSpacing: "2px", marginBottom: "15px" }}>MEU PLANO ALIMENTAR ATUAL</p>
            <div style={{ color: "#ccc", fontSize: "13px", lineHeight: "1.6", whiteSpace: "pre-wrap" }}>
                {dieta || "Aguardando a Dra. Tamires liberar o seu plano para este ciclo..."}
            </div>
        </div>

        <div style={{ textAlign: "center", marginTop: "60px" }}>
          <p style={{ color: "#1a1a1a", fontSize: "8px", letterSpacing: "1px" }}>
            PLATAFORMA EXCLUSIVA TAMIRES PRADO
          </p>
        </div>
      </div>
    </Layout>
  );
};

export default AreaPaciente;