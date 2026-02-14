import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import logoImg from '../assets/logo.jpeg';

const RegistroPaciente = () => {
  const navigate = useNavigate();
  const [dados, setDados] = useState({ 
    nome: '', 
    email: '', 
    senha: '', 
    peso: '', 
    altura: '' 
  });
  const [imc, setImc] = useState<number | null>(null);

  // Lógica de Especialista: Cálculo de IMC em Tempo Real
  useEffect(() => {
    const p = parseFloat(dados.peso);
    const a = parseFloat(dados.altura);
    if (p > 0 && a > 0) {
      const valor = p / (a * a);
      setImc(valor);
    } else {
      setImc(null);
    }
  }, [dados.peso, dados.altura]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Ajuste de Tipagem para o Backend (Evita o erro de cadastro)
      const payload = {
        nome: dados.nome,
        email: dados.email,
        senha: dados.senha,
        tipo: 'paciente',
        peso: parseFloat(dados.peso),
        altura: parseFloat(dados.altura),
        imc_inicial: imc ? parseFloat(imc.toFixed(2)) : 0
      };

      await api.post('/auth/registro', payload);
      
      alert("Cadastro realizado com sucesso! Bem-vindo à sua jornada.");
      navigate('/login');
    } catch (err: any) {
      const erroMsg = err.response?.data?.detail || "Verifique se o e-mail já está em uso.";
      alert("Erro ao realizar cadastro: " + erroMsg);
    }
  };

  // --- ESTILOS PADRÃO LUXO TAMIRES PRADO ---
  const inputStyle = {
    width: '100%',
    background: 'transparent',
    border: 'none',
    borderBottom: '1px solid #1a1a1a',
    color: 'white',
    padding: '12px 0',
    marginBottom: '25px',
    outline: 'none',
    fontSize: '14px',
    borderRadius: '0',
    letterSpacing: '1px'
  };

  return (
    <div style={{ backgroundColor: '#000', minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '20px' }}>
      <div style={{ width: '100%', maxWidth: '450px', padding: '50px', border: '1px solid #111', backgroundColor: '#050505', textAlign: 'center', borderRadius: '4px' }}>
        
        <img src={logoImg} alt="Logo" style={{ width: '80px', marginBottom: '20px' }} />
        <h2 style={{ color: '#fff', fontFamily: "'Playfair Display', serif", letterSpacing: '4px', marginBottom: '10px', textTransform: 'uppercase' }}>
          Nova Jornada
        </h2>
        <p style={{ color: '#4A4A4A', fontSize: '9px', letterSpacing: '3px', marginBottom: '40px' }}>
          INSIRA SEUS DADOS PARA INICIAR
        </p>

        <form onSubmit={handleSubmit} style={{ textAlign: 'left' }}>
          <label style={{ color: '#4A4A4A', fontSize: '9px', letterSpacing: '2px' }}>NOME COMPLETO</label>
          <input 
            style={inputStyle} 
            onChange={e => setDados({...dados, nome: e.target.value})} 
            required 
          />
          
          <label style={{ color: '#4A4A4A', fontSize: '9px', letterSpacing: '2px' }}>E-MAIL DE ACESSO</label>
          <input 
            type="email" 
            style={inputStyle} 
            onChange={e => setDados({...dados, email: e.target.value})} 
            required 
          />
          
          <label style={{ color: '#4A4A4A', fontSize: '9px', letterSpacing: '2px' }}>CRIE UMA SENHA</label>
          <input 
            type="password" 
            style={inputStyle} 
            onChange={e => setDados({...dados, senha: e.target.value})} 
            required 
          />
          
          <div style={{ display: 'flex', gap: '30px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ color: '#4A4A4A', fontSize: '9px', letterSpacing: '2px' }}>PESO (KG)</label>
              <input 
                type="number" 
                step="0.1" 
                style={inputStyle} 
                onChange={e => setDados({...dados, peso: e.target.value})} 
                required 
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ color: '#4A4A4A', fontSize: '9px', letterSpacing: '2px' }}>ALTURA (M)</label>
              <input 
                type="number" 
                step="0.01" 
                style={inputStyle} 
                onChange={e => setDados({...dados, altura: e.target.value})} 
                required 
              />
            </div>
          </div>

          {/* ÁREA DE IMC DINÂMICA */}
          {imc && (
            <div style={{ marginBottom: '35px', padding: '20px', border: '1px solid #c5a059', textAlign: 'center', backgroundColor: 'rgba(197, 160, 89, 0.05)' }}>
              <small style={{ color: '#c5a059', display: 'block', fontSize: '9px', letterSpacing: '2px', marginBottom: '10px' }}>
                SEU IMC ATUAL ESTIMADO
              </small>
              <span style={{ fontSize: '28px', color: '#fff', fontWeight: '300', fontFamily: "'Playfair Display', serif" }}>
                {imc.toFixed(1)}
              </span>
            </div>
          )}

          <button type="submit" style={{ width: '100%', padding: '16px', backgroundColor: '#c5a059', color: '#000', border: 'none', fontWeight: 'bold', cursor: 'pointer', letterSpacing: '3px', fontSize: '11px' }}>
            FINALIZAR CADASTRO
          </button>
          
          <p onClick={() => navigate('/login')} style={{ color: '#4A4A4A', fontSize: '10px', textAlign: 'center', marginTop: '25px', cursor: 'pointer', letterSpacing: '1px' }}>
            JÁ POSSUI CONTA? <span style={{ color: '#fff' }}>ENTRAR</span>
          </p>
        </form>
      </div>
    </div>
  );
};

export default RegistroPaciente;