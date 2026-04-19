import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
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

const Prontuario = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [paciente, setPaciente] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [dadosGrafico, setDadosGrafico] = useState<any[]>([]);
  const [notas, setNotas] = useState("");

  const [novoPeso, setNovoPeso] = useState("");
  const [novaAltura, setNovaAltura] = useState(""); 
  const [showModal, setShowModal] = useState(false);
  const [medidas, setMedidas] = useState({
    cintura: "", abdomen: "", quadril: "", 
    braco_esq: "", braco_dir: "", coxa_esq: "", coxa_dir: ""
  });

  const [dataConsulta, setDataConsulta] = useState("");
  const [horaConsulta, setHoraConsulta] = useState("");

  const carregarDados = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) { navigate("/login"); return; }

      const res = await api.get(`/paciente/dados/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const resGrafico = await api.get(`/paciente/${id}/grafico-evolucao`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setPaciente(res.data);
      setNotas(res.data.observacoes || "");
      setDataConsulta(res.data.data_consulta || "");
      setHoraConsulta(res.data.horario_consulta || "");
      setNovaAltura(res.data.altura || ""); 

      setDadosGrafico(resGrafico.data);
      
    } catch (error) {
      console.error("Erro ao carregar prontuário", error);
      navigate("/nutridashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { carregarDados(); }, [id]);

  const handleRegistrarEvolucao = async () => {
    try {
      const payload = {
        peso: novoPeso ? parseFloat(novoPeso) : paciente?.peso,
        altura: novaAltura ? parseFloat(novaAltura) : paciente?.altura,
        ...Object.fromEntries(Object.entries(medidas).map(([k, v]) => [k, v ? parseFloat(v) : null]))
      };

      await api.post(`/paciente/evolucao/${id}`, payload);
      alert("Evolução registrada! O gráfico e o IMC foram atualizados.");
      setShowModal(false);
      setNovoPeso("");
      setMedidas({cintura: "", abdomen: "", quadril: "", braco_esq: "", braco_dir: "", coxa_esq: "", coxa_dir: ""});
      await carregarDados(); 
    } catch (error) {
      alert("Erro ao registrar dados biométricos.");
    }
  };

  const handleSalvarNotas = async () => {
    try {
        await api.post(`/paciente/evolucao/${id}`, { observacoes: notas });
        alert("Plano alimentar salvo com sucesso!");
        carregarDados();
    } catch (error) {
        alert("Erro ao salvar notas clínicas.");
    }
  };

  const handleGerarPDF = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await api.get(`/paciente/pdf/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Plano_Alimentar_${paciente?.nome}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      alert("Erro ao gerar PDF.");
    }
  };

  const handleAgendar = async () => {
    try {
      await api.post(`/paciente/agendar/${id}`, { 
        data_consulta: dataConsulta, 
        horario_consulta: horaConsulta 
      });
      alert("Próxima consulta atualizada!");
      carregarDados();
    } catch (error) {
      alert("Erro ao processar agendamento.");
    }
  };

  if (loading) return <Layout userNome="Dra. Tamires Prado" userTipo="NUTRI"><div style={{color: "#c5a059", textAlign: "center", marginTop: "100px"}}>CARREGANDO...</div></Layout>;

  return (
    <Layout userNome="Dra. Tamires Prado" userTipo="NUTRI">
      <div style={{ padding: "40px", maxWidth: "1200px", margin: "0 auto", backgroundColor: "#000", position: "relative" }}>
        
        {/* MODAL: REGISTRO DE MEDIDAS ANTROPOMÉTRICAS */}
        {showModal && (
          <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", backgroundColor: "rgba(0,0,0,0.9)", zIndex: 1000, display: "flex", justifyContent: "center", alignItems: "center" }}>
            <div style={{ background: "#050505", border: "1px solid #c5a059", padding: "40px", width: "450px", borderRadius: "4px" }}>
              <h3 style={{ color: "#c5a059", fontSize: "12px", letterSpacing: "2px", marginBottom: "30px", textAlign: "center" }}>AVALIAÇÃO ANTROPOMÉTRICA</h3>
              
              <div style={{ marginBottom: "20px", borderBottom: "1px solid #111", paddingBottom: "15px" }}>
                {/* ATUALIZAÇÃO: Label conectada ao ID altura_modal */}
                <label htmlFor="altura_modal" style={{ color: "#c5a059", fontSize: "9px", display: "block", marginBottom: "5px", textTransform: "uppercase" }}>Altura Atual (Metros)</label>
                <input 
                  id="altura_modal"
                  name="altura"
                  type="number" step="0.01" value={novaAltura} 
                  onChange={(e) => setNovaAltura(e.target.value)}
                  placeholder="Ex: 1.70"
                  style={{ backgroundColor: "#000", border: "1px solid #222", color: "#fff", padding: "10px", width: "100%", outline: "none" }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px" }}>
                {Object.keys(medidas).map((m) => (
                  <div key={m}>
                    {/* ATUALIZAÇÃO: Label conectada dinamicamente ao ID da medida */}
                    <label htmlFor={`input_${m}`} style={{ color: "#4A4A4A", fontSize: "9px", display: "block", marginBottom: "5px", textTransform: "uppercase" }}>{m.replace("_", " ")}</label>
                    <input 
                      id={`input_${m}`}
                      name={m}
                      type="number" 
                      placeholder="00.0"
                      style={{ backgroundColor: "#000", border: "1px solid #222", color: "#fff", padding: "8px", width: "100%", outline: "none" }}
                      onChange={(e) => setMedidas({...medidas, [m]: e.target.value})}
                    />
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", gap: "10px", marginTop: "30px" }}>
                <button onClick={handleRegistrarEvolucao} style={{ flex: 1, background: "#c5a059", color: "#000", border: "none", padding: "10px", fontWeight: "bold", cursor: "pointer", fontSize: "10px" }}>SALVAR TUDO</button>
                <button onClick={() => setShowModal(false)} style={{ flex: 1, background: "transparent", color: "#fff", border: "1px solid #333", padding: "10px", cursor: "pointer", fontSize: "10px" }}>CANCELAR</button>
              </div>
            </div>
          </div>
        )}

        <div style={{ marginBottom: "20px" }}>
          <button onClick={() => navigate("/nutridashboard")} style={{ background: "none", border: "none", color: "#c5a059", fontSize: "11px", cursor: "pointer", letterSpacing: "2px", fontWeight: "bold" }}>← VOLTAR</button>
        </div>

        <div style={{ marginBottom: "40px", borderBottom: "1px solid #1a1a1a", paddingBottom: "20px" }}>
          <h1 style={{ color: "#fff", fontSize: "28px", fontWeight: "300" }}>{paciente?.nome}</h1>
          <p style={{ color: "#4A4A4A", fontSize: "10px", letterSpacing: "2px", fontWeight: "bold" }}>PRONTUÁRIO DIGITAL E EVOLUÇÃO</p>
        </div>

        <div style={{ marginBottom: "30px", padding: "15px", borderLeft: "3px solid #c5a059", backgroundColor: "#050505", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
                <p style={{ color: "#4A4A4A", fontSize: "10px", margin: 0 }}>PRÓXIMA ETAPA DO ACOMPANHAMENTO</p>
                <p style={{ color: "#fff", fontSize: "14px", margin: "5px 0 0 0" }}>
                    {paciente?.data_consulta 
                        ? `Consulta agendada para ${paciente.data_consulta} às ${paciente.horario_consulta}`
                        : "Nenhuma consulta futura agendada no momento."}
                </p>
            </div>
            <div style={{ textAlign: "right" }}>
                <span style={{ color: "#c5a059", fontSize: "12px", fontWeight: "bold" }}>
                    {dadosGrafico.length}º Registro de Evolução
                </span>
            </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "30px" }}>
          
          <div style={{ border: "1px solid #1a1a1a", padding: "30px", backgroundColor: "#050505" }}>
            <p style={{ color: "#c5a059", fontSize: "10px", letterSpacing: "2px", marginBottom: "20px" }}>DADOS BIOMÉTRICOS</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "20px", marginBottom: "25px" }}>
              <div>
                <label style={{ color: "#4A4A4A", fontSize: "9px" }}>PESO</label>
                <p style={{ color: "#fff", fontSize: "18px" }}>{paciente?.peso || 0} kg</p>
              </div>
              <div>
                <label style={{ color: "#4A4A4A", fontSize: "9px" }}>ALTURA</label>
                <p style={{ color: "#fff", fontSize: "18px" }}>{paciente?.altura || "--"}m</p>
              </div>
              <div>
                <label style={{ color: "#4A4A4A", fontSize: "9px" }}>IMC</label>
                <p style={{ color: "#fff", fontSize: "18px" }}>{paciente?.imc || "--"}</p>
              </div>
            </div>

            <div style={{ borderTop: "1px solid #111", paddingTop: "20px", marginBottom: "20px" }}>
              {/* ATUALIZAÇÃO: Conexão da label com o input de peso rápido */}
              <label htmlFor="quick_peso" style={{ color: "#4A4A4A", fontSize: "9px", display: "block", marginBottom: "8px" }}>REGISTRAR NOVA PESAGEM / MEDIDAS</label>
              <div style={{ display: "flex", gap: "10px" }}>
                <input 
                  id="quick_peso"
                  name="novo_peso"
                  type="number" value={novoPeso} onChange={(e) => setNovoPeso(e.target.value)} placeholder="KG"
                  style={{ backgroundColor: "#000", border: "1px solid #333", color: "#fff", padding: "5px 10px", width: "60px", outline: "none" }}
                />
                <button onClick={handleRegistrarEvolucao} style={{ background: "#c5a059", color: "#000", border: "none", padding: "5px 12px", fontSize: "9px", fontWeight: "bold", cursor: "pointer" }}>PESO</button>
                <button onClick={() => setShowModal(true)} style={{ background: "transparent", border: "1px solid #c5a059", color: "#c5a059", padding: "5px 12px", fontSize: "9px", fontWeight: "bold", cursor: "pointer" }}>+ MEDIDAS</button>
              </div>
            </div>

            <div style={{ borderTop: "1px solid #111", paddingTop: "20px" }}>
              {/* ATUALIZAÇÃO: Conexão das labels com os inputs de agendamento */}
              <label htmlFor="data_c" style={{ color: "#4A4A4A", fontSize: "9px", display: "block", marginBottom: "8px" }}>PRÓXIMA CONSULTA</label>
              <div style={{ display: "flex", gap: "10px" }}>
                <input id="data_c" name="data_consulta" type="text" value={dataConsulta} onChange={(e) => setDataConsulta(e.target.value)} placeholder="DD/MM" style={{ backgroundColor: "#000", border: "1px solid #333", color: "#fff", padding: "5px 10px", width: "70px", outline: "none", fontSize: "12px" }} />
                <input id="hora_c" name="hora_consulta" type="text" value={horaConsulta} onChange={(e) => setHoraConsulta(e.target.value)} placeholder="00:00" style={{ backgroundColor: "#000", border: "1px solid #333", color: "#fff", padding: "5px 10px", width: "70px", outline: "none", fontSize: "12px" }} />
                <button onClick={handleAgendar} style={{ background: "transparent", border: "1px solid #c5a059", color: "#c5a059", padding: "5px 10px", fontSize: "9px", fontWeight: "bold", cursor: "pointer" }}>AGENDAR</button>
              </div>
            </div>
          </div>

          <div style={{ border: "1px solid #1a1a1a", padding: "30px", backgroundColor: "#050505" }}>
            <p style={{ color: "#c5a059", fontSize: "10px", letterSpacing: "2px", marginBottom: "20px" }}>HISTÓRICO DE PESO</p>
            <div style={{ width: "100%", height: 200 }}>
              <ResponsiveContainer>
                <LineChart data={dadosGrafico}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" vertical={false} />
                  <XAxis dataKey="data" stroke="#333" fontSize={10} />
                  <YAxis hide domain={["dataMin - 5", "dataMax + 5"]} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#000", border: "1px solid #1a1a1a", color: "#fff", fontSize: "12px" }} 
                    itemStyle={{ color: "#c5a059" }} 
                  />
                  <Line 
                    type="monotone" 
                    dataKey="peso" 
                    stroke="#c5a059" 
                    strokeWidth={2} 
                    dot={{ fill: "#c5a059", r: 4 }} 
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* COMPARAÇÃO DE MEDIDAS */}
        <div style={{ marginTop: "30px", border: "1px solid #1a1a1a", padding: "30px", backgroundColor: "#050505" }}>
          <p style={{ color: "#c5a059", fontSize: "10px", letterSpacing: "2px", marginBottom: "20px" }}>COMPARAÇÃO DE MEDIDAS (cm)</p>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px", color: "#ccc" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid #222", textAlign: "left" }}>
                  <th style={{ padding: "10px", color: "#4A4A4A", fontWeight: "normal" }}>DATA</th>
                  <th style={{ padding: "10px", color: "#4A4A4A", fontWeight: "normal" }}>CINTURA</th>
                  <th style={{ padding: "10px", color: "#4A4A4A", fontWeight: "normal" }}>ABDÔMEN</th>
                  <th style={{ padding: "10px", color: "#4A4A4A", fontWeight: "normal" }}>QUADRIL</th>
                  <th style={{ padding: "10px", color: "#4A4A4A", fontWeight: "normal" }}>BRAÇO (D/E)</th>
                </tr>
              </thead>
              <tbody>
                {paciente?.historico_completo?.slice().reverse()
                  .filter((reg: any) => reg.peso || reg.cintura || reg.abdomen) 
                  .map((reg: any, idx: number) => (
                  <tr key={idx} style={{ borderBottom: "1px solid #111" }}>
                    <td style={{ padding: "12px", color: "#c5a059" }}>{reg.data}</td>
                    <td style={{ padding: "12px" }}>{reg.cintura || "--"}</td>
                    <td style={{ padding: "12px" }}>{reg.abdomen || "--"}</td>
                    <td style={{ padding: "12px" }}>{reg.quadril || "--"}</td>
                    <td style={{ padding: "12px" }}>{reg.braco_dir || "--"} / {reg.braco_esq || "--"}</td>
                  </tr>
                ))}
                {dadosGrafico.length === 0 && (
                    <tr>
                        <td colSpan={5} style={{textAlign: 'center', padding: '20px', color: '#4A4A4A'}}>Nenhuma medida registrada até o momento.</td>
                    </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* PLANO ALIMENTAR + BOTÕES DE AÇÃO */}
        <div style={{ marginTop: "30px", border: "1px solid #1a1a1a", padding: "30px", backgroundColor: "#050505" }}>
          {/* ATUALIZAÇÃO: Label conectada ao textarea */}
          <label htmlFor="plano_alimentar" style={{ color: "#c5a059", fontSize: "10px", letterSpacing: "2px", marginBottom: "15px", display: "block" }}>OBSERVAÇÕES CLÍNICAS / PLANO ALIMENTAR</label>
          <textarea
            id="plano_alimentar"
            name="observacoes"
            style={{ width: "100%", height: "150px", backgroundColor: "transparent", border: "1px solid #111", color: "#ccc", padding: "15px", outline: "none", resize: "none", fontSize: "14px" }}
            placeholder="Digite aqui o plano alimentar ou notas da consulta..."
            value={notas}
            onChange={(e) => setNotas(e.target.value)}
          />
          
          <div style={{ display: 'flex', gap: '15px', marginTop: '20px' }}>
            <button 
                onClick={handleSalvarNotas} 
                style={{ background: "transparent", border: "1px solid #c5a059", color: "#c5a059", padding: "10px 25px", fontSize: "10px", cursor: "pointer", fontWeight: "bold" }}>
                SALVAR PLANO ALIMENTAR
            </button>

            <button 
                onClick={handleGerarPDF} 
                style={{ background: "#c5a059", border: "none", color: "#000", padding: "10px 25px", fontSize: "10px", cursor: "pointer", fontWeight: "bold" }}>
                GERAR PDF PARA O PACIENTE
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Prontuario;