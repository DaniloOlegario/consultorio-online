import React from 'react';
import { useNavigate } from 'react-router-dom';
import logoImg from '../assets/logo.jpeg'; 

interface LayoutProps {
  children: React.ReactNode;
  userNome?: string | null;
  userTipo?: string | null; // Agora ele será lido!
}

const Layout = ({ children, userNome, userTipo }: LayoutProps) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <div className="min-vh-100 d-flex flex-column" style={{ backgroundColor: '#000', color: '#fff' }}>
      {/* HEADER PREMIUM - IGUAL À IMAGEM */}
      <header className="py-4" style={{ backgroundColor: '#000' }}>
        <div className="container d-flex justify-content-between align-items-center">
          <div className="d-flex align-items-center gap-3">
            <img src={logoImg} alt="Logo" style={{ width: '40px', opacity: 0.7 }} />
            <div>
              <div className="d-flex align-items-center gap-2">
                <h1 className="m-0 fs-4 fw-light" style={{ letterSpacing: '1px' }}>
                  Bem-vinda, {userNome || 'Dra. Tamires Prado'}
                </h1>
                
                {/* O USERTIPO SENDO USADO AQUI PARA MATAR O ERRO */}
                {userTipo && (
                  <span style={{ 
                    fontSize: '9px', 
                    padding: '2px 8px', 
                    border: '1px solid #c5a059', 
                    color: '#c5a059', 
                    borderRadius: '10px',
                    textTransform: 'uppercase',
                    letterSpacing: '1px'
                  }}>
                    {userTipo}
                  </span>
                )}
              </div>
              <p className="text-secondary small m-0" style={{ fontSize: '10px', letterSpacing: '2px' }}>
                SISTEMA DE GESTÃO ATIVA
              </p>
            </div>
          </div>

          <button 
            onClick={handleLogout} 
            className="btn btn-sm border-danger text-danger"
            style={{ fontSize: '12px', padding: '5px 15px', background: 'transparent' }}
          >
            SAIR
          </button>
        </div>
      </header>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="flex-grow-1 container py-4">
        {children}
      </main>

      <footer className="py-4 text-center" style={{ color: '#333', fontSize: '10px' }}>
        &copy; 2026 TI INFRASTRUCTURE SYSTEM - MASTER ACCESS [cite: 2026-01-25]
      </footer>
    </div>
  );
};

export default Layout;