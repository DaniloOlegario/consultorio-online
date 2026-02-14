import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import api from '../services/api';
import Layout from '../components/Layout';
import { jsPDF } from 'jspdf'; // Importação do PDF recuperada!
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Prontuario = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [paciente, setPaciente] = useState<any>(null);
  const [evolucao, setEvolucao] = useState('');
  const [peso, setPeso] = useState('');
  const [dataConsulta, setDataConsulta] = useState('');
  const [horarioConsulta, setHorarioConsulta] = useState('');

  useEffect(() => {
    const carregarDados = async () => {
      try {
        const res = await api.get(`/admin/usuarios/${id}`);
        setPaciente(res.data);
        setEvolucao(res.data.evolucao || ''); 
        setPeso(res.data.peso || '');
        setDataConsulta(res.data.data_consulta || '');
        setHorarioConsulta(res.data.horario_consulta || '');
      } catch (e) { console.error("Erro ao carregar"); }
    };
    carregarDados();
  }, [id]);

  // FUNÇÃO DE GERAR PDF RECUPERADA E MELHORADA
  const gerarPDF = () => {
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.text(`PRONTUÁRIO NUTRICIONAL: ${paciente?.nome}`, 10, 20);
    doc.setFont("helvetica", "normal");
    doc.text(`Evolução: ${evolucao}`, 10, 30);
    doc.text(`Peso Atual: ${peso} kg`, 10, 40);
    doc.text(`Próxima Consulta: ${dataConsulta} às ${horarioConsulta}`, 10, 50);
    doc.save(`Prontuario_${paciente?.nome}.pdf`);
  };

  const handleSalvar = async () => {
    try {
      await api.put(`/admin/usuarios/${id}`, { 
        evolucao, 
        peso: parseFloat(peso), 
        data_consulta: dataConsulta, 
        horario_consulta: horarioConsulta 
      });
      alert("Agenda e Prontuário Atualizados!");
    } catch (e) { alert("Erro ao salvar."); }
  };

  const inputStyle = { background: 'transparent', border: '1px solid #333', color: '#fff', padding: '12px', borderRadius: '4px', width: '100%' };

  return (
    <Layout userNome="Dra. Tamires Prado" userTipo="NUTRI">
      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <button onClick={() => navigate('/nutridashboard')} style={{ color: '#666', cursor: 'pointer', background: 'none', border: 'none' }}>← VOLTAR</button>
            {/* BOTÃO DE PDF REINSERIDO NO TOPO */}
            <button onClick={gerarPDF} style={{ color: '#c5a059', border: '1px solid #c5a059', background: 'none', padding: '5px 15px', fontSize: '10px', cursor: 'pointer' }}>
                GERAR RELATÓRIO PDF
            </button>
        </div>
        
        <h2 style={{ color: '#c5a059', fontFamily: 'serif' }}>Prontuário: {paciente?.nome}</h2>

        <div style={{ marginTop: '20px' }}>
          <label style={{ fontSize: '10px', color: '#666' }}>EVOLUÇÃO CLÍNICA</label>
          <textarea value={evolucao} onChange={(e) => setEvolucao(e.target.value)} style={{ ...inputStyle, height: '100px', marginTop: '10px' }} />
        </div>

        {/* GRÁFICO PRESERVADO */}
        <div style={{ width: '100%', height: 200, margin: '30px 0' }}>
          <ResponsiveContainer>
            <LineChart data={[{d: 'Jan', p: 90}, {d: 'Fev', p: parseFloat(peso) || 85}]}>
              <CartesianGrid stroke="#222" />
              <XAxis dataKey="d" stroke="#444" />
              <YAxis stroke="#444" />
              <Tooltip contentStyle={{ backgroundColor: '#000', border: '1px solid #333' }} />
              <Line type="monotone" dataKey="p" stroke="#c5a059" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* AGENDAMENTO PRESERVADO */}
        <div style={{ display: 'flex', gap: '15px', marginTop: '20px', padding: '20px', border: '1px solid #c5a059', borderRadius: '4px' }}>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: '10px', color: '#c5a059' }}>DATA DA CONSULTA</label>
            <input type="date" value={dataConsulta} onChange={(e) => setDataConsulta(e.target.value)} style={{ ...inputStyle, marginTop: '10px' }} />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: '10px', color: '#c5a059' }}>HORÁRIO</label>
            <input type="time" value={horarioConsulta} onChange={(e) => setHorarioConsulta(e.target.value)} style={{ ...inputStyle, marginTop: '10px' }} />
          </div>
        </div>

        <button onClick={handleSalvar} style={{ backgroundColor: '#c5a059', color: '#000', width: '100%', padding: '15px', marginTop: '30px', fontWeight: 'bold', cursor: 'pointer', border: 'none' }}>
          SALVAR ALTERAÇÕES
        </button>
      </div>
    </Layout>
  );
};

export default Prontuario;