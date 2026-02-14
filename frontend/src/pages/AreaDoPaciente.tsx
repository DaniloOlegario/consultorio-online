import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Layout from '../components/Layout';

const AreaPaciente = () => {
  const navigate = useNavigate();
  const [agendamento, setAgendamento] = useState({ data: 'Carregando...', hora: '--:--' });
  const pacienteNome = localStorage.getItem("user_nome") || "Paciente";

  useEffect(() => {
    const carregarAgendamento = async () => {
      const id = localStorage.getItem("user_id");
      const res = await api.get(`/paciente/dados/${id}`);
      setAgendamento({ data: res.data.data_consulta, hora: res.data.horario_consulta });
    };
    carregarAgendamento();
  }, []);

  return (
    <Layout userNome={pacienteNome} userTipo="PACIENTE">
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minHeight: '80vh', textAlign: 'center' }}>
        <h1 style={{ color: '#fff', fontSize: '32px', marginTop: '50px' }}>Olá, {pacienteNome}</h1>
        <p style={{ color: '#c5a059', letterSpacing: '3px', fontSize: '10px' }}>MINHA JORNADA NUTRICIONAL</p>

        <div style={{ border: '1px solid #333', padding: '40px', marginTop: '40px', width: '100%', maxWidth: '450px' }}>
          <p style={{ color: '#666', fontSize: '11px' }}>PRÓXIMA CONSULTA</p>
          <h2 style={{ color: '#fff', fontWeight: 'normal', margin: '20px 0' }}>
            {agendamento.data} às {agendamento.hora} via Google Meet
          </h2>
          <button onClick={() => window.open('https://meet.google.com/new', '_blank')} style={{ backgroundColor: '#fff', width: '100%', padding: '15px', fontWeight: 'bold', cursor: 'pointer' }}>
            ACESSAR SALA VIRTUAL
          </button>
        </div>

        <button onClick={() => { localStorage.clear(); navigate('/login'); }} style={{ color: '#ff4d4d', border: '1px solid #ff4d4d', padding: '10px 25px', marginTop: '50px', cursor: 'pointer', background: 'transparent' }}>
          SAIR DA CONTA
        </button>
      </div>
    </Layout>
  );
};
export default AreaPaciente;