import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Layout from '../components/Layout';

const NutriDashboard = () => {
  const navigate = useNavigate();
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [loading, setLoading] = useState(true); // Agora vamos usar!

  useEffect(() => {
    const carregarUsuarios = async () => {
      try {
        const res = await api.get('/admin/usuarios');
        setUsuarios(res.data);
      } catch (e) {
        console.error("Erro ao buscar usuários");
      } finally {
        setLoading(false); // Desativa o carregamento
      }
    };
    carregarUsuarios();
  }, []);

  if (loading) {
    return (
      <Layout userNome="Dra. Tamires Prado" userTipo="NUTRI">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh', color: '#c5a059' }}>
          <p style={{ letterSpacing: '3px', fontSize: '12px' }}>CARREGANDO DADOS...</p>
        </div>
      </Layout>
    );
  }

  const totalPacientes = usuarios.filter(u => u.tipo === 'paciente').length;
  const pendencias = usuarios.filter(u => u.tipo === 'paciente' && !u.pago).length;

  return (
    <Layout userNome="Dra. Tamires Prado" userTipo="NUTRI">
      <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto' }}>
        
        {/* CARDS DE MÉTRICAS - PRESERVADOS */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '50px' }}>
          {[
            { label: 'TOTAL PACIENTES', value: totalPacientes, color: '#c5a059' },
            { label: 'PAGAMENTOS EM DIA', value: totalPacientes - pendencias, color: '#fff' },
            { label: 'PENDÊNCIAS', value: pendencias, color: pendencias > 0 ? '#f44336' : '#fff' },
            { label: 'TAXA DE ADESÃO', value: '0%', color: '#4caf50' }
          ].map((item, i) => (
            <div key={i} style={{ border: '1px solid #1a1a1a', padding: '30px', textAlign: 'center', background: 'rgba(255,255,255,0.02)' }}>
              <p style={{ color: '#444', fontSize: '10px', letterSpacing: '2px', marginBottom: '15px' }}>{item.label}</p>
              <h2 style={{ color: item.color, fontSize: '32px', margin: 0, fontWeight: 'normal' }}>{item.value}</h2>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
          <h2 style={{ color: '#fff', fontWeight: 'normal', fontSize: '20px' }}>Painel de Prontuários</h2>
          <button style={{ backgroundColor: '#c5a059', border: 'none', padding: '10px 20px', fontSize: '10px', fontWeight: 'bold', cursor: 'pointer' }}>+ NOVO PACIENTE</button>
        </div>

        {/* LISTA DE CARDS - LAYOUT REFINADO */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '20px' }}>
          {usuarios.filter(u => u.tipo === 'paciente').map((user) => (
            <div key={user.id} style={{ background: '#070707', border: '1px solid #1a1a1a', padding: '25px', borderRadius: '2px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '25px' }}>
                <div>
                  <h3 style={{ color: '#fff', fontSize: '16px', fontWeight: 'normal', margin: 0, letterSpacing: '1px' }}>{user.nome}</h3>
                  <p style={{ color: '#333', fontSize: '11px', margin: '5px 0 0 0' }}>{user.email}</p>
                </div>
                <span style={{ 
                  fontSize: '9px', padding: '3px 8px', 
                  border: `1px solid ${user.pago ? '#4caf50' : '#f44336'}`, 
                  color: user.pago ? '#4caf50' : '#f44336' 
                }}>
                  {user.pago ? 'EM DIA' : 'PENDENTE'}
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px', paddingBottom: '20px', borderBottom: '1px solid #111' }}>
                <div>
                  <p style={{ color: '#333', fontSize: '9px', marginBottom: '8px' }}>IMC INICIAL</p>
                  <p style={{ color: '#c5a059', margin: 0, fontSize: '14px' }}>{user.imc_inicial || '0.00'}</p>
                </div>
                <div>
                  <p style={{ color: '#333', fontSize: '9px', marginBottom: '8px' }}>PESO ATUAL</p>
                  <p style={{ color: '#fff', margin: 0, fontSize: '14px' }}>{user.peso || '0'} kg</p>
                </div>
                <div>
                  <p style={{ color: '#333', fontSize: '9px', marginBottom: '8px' }}>PRÓX. CONSULTA</p>
                  <p style={{ color: user.data_consulta !== "A definir" ? '#c5a059' : '#333', margin: 0, fontSize: '12px' }}>
                    {user.data_consulta !== "A definir" ? user.data_consulta : "Pendente"}
                  </p>
                </div>
              </div>

              <button 
                onClick={() => navigate(`/prontuario/${user.id}`)}
                style={{ background: 'none', border: 'none', color: '#c5a059', fontSize: '10px', marginTop: '20px', cursor: 'pointer', letterSpacing: '1px', padding: 0 }}
              >
                EVOLUÇÃO E PRONTUÁRIO →
              </button>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default NutriDashboard;