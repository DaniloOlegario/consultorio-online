import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import logoImg from '../assets/logo.jpeg'; 

const Dashboard = () => {
  const [pacientes, setPacientes] = useState<any[]>([]);
  const [busca, setBusca] = useState('');
  const navigate = useNavigate();

  const userNome = localStorage.getItem("user_nome");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { navigate('/login'); return; }

    fetch("http://127.0.0.1:8000/pacientes", {
      headers: { "Authorization": `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => setPacientes(Array.isArray(data) ? data : []))
    .catch(err => console.error(err));
  }, [navigate]);

  const filtrados = pacientes.filter(p => 
    p.nome.toLowerCase().includes(busca.toLowerCase()) || 
    p.email.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <div className="min-vh-100 bg-black text-white pb-5">
      {/* HEADER SIGNATURE */}
      <header className="py-4 border-bottom border-secondary mb-5" style={{ borderColor: '#1A1A1A !important' }}>
        <div className="container d-flex justify-content-between align-items-center">
          <div className="d-flex align-items-center gap-3">
            <img src={logoImg} alt="Logo" style={{ width: '120px', height: 'auto' }} />
            <div className="border-start border-secondary ps-3 ms-2 d-none d-md-block">
              <span className="logo-signature fs-5" style={{ fontFamily: "'Playfair Display', serif" }}>Tamires Prado</span>
            </div>
          </div>
          
          <div className="text-end">
            <small className="text-secondary d-block" style={{ letterSpacing: '2px' }}>PAINEL DE GESTÃO</small>
            <span className="small fw-light">{userNome}</span>
            <button 
              onClick={() => { localStorage.clear(); navigate('/login'); }} 
              className="btn btn-sm btn-link text-danger text-decoration-none ms-3 small"
            >
              SAIR
            </button>
          </div>
        </div>
      </header>

      <div className="container">
        <div className="d-flex justify-content-between align-items-end mb-4">
          <div>
            <h2 className="fw-light mb-0" style={{ letterSpacing: '1px' }}>Pacientes</h2>
            <p className="text-secondary small">Gerencie os prontuários e evoluções nutricionais.</p>
          </div>
          <button 
            onClick={() => navigate('/cadastro')} 
            className="btn btn-signature px-4"
          >
            + CADASTRAR NOVO
          </button>
        </div>

        {/* BUSCA MINIMALISTA */}
        <div className="mb-5">
          <input 
            type="text" 
            className="form-control bg-transparent border-0 border-bottom border-secondary text-white rounded-0 shadow-none px-0 py-3" 
            placeholder="PESQUISAR POR NOME OU E-MAIL..."
            onChange={(e) => setBusca(e.target.value)}
            style={{ fontSize: '0.8rem', letterSpacing: '2px' }}
          />
        </div>

        {/* GRID DE PACIENTES */}
        <div className="row g-4">
          {filtrados.length > 0 ? filtrados.map((p) => (
            <div key={p.id} className="col-md-6 col-lg-4" onClick={() => navigate(`/prontuario/${p.id}`)} style={{ cursor: 'pointer' }}>
              <div className="p-4" style={{ border: '1px solid #1A1A1A', borderRadius: '4px', transition: 'all 0.3s' }} 
                   onMouseEnter={(e) => e.currentTarget.style.borderColor = '#4A4A4A'}
                   onMouseLeave={(e) => e.currentTarget.style.borderColor = '#1A1A1A'}>
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <h5 className="fw-normal mb-0 text-white">{p.nome}</h5>
                  <i className="bi bi-arrow-up-right text-secondary"></i>
                </div>
                <p className="text-secondary small mb-3">{p.email}</p>
                <div className="d-flex gap-2">
                  <span className="badge rounded-0 border border-secondary fw-light text-secondary" style={{ fontSize: '0.6rem' }}>
                    IMC: {p.imc?.toFixed(1) || '--'}
                  </span>
                  <span className="badge rounded-0 border border-secondary fw-light text-secondary" style={{ fontSize: '0.6rem' }}>
                    PACIENTE ATIVO
                  </span>
                </div>
              </div>
            </div>
          )) : (
            <div className="text-center py-5">
              <p className="text-secondary">Nenhum registro encontrado para esta busca.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;