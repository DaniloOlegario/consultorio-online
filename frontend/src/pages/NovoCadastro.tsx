import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import logoImg from '../assets/logo.jpeg';

const NovoCadastro = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    telefone: '',
    objetivo: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await api.post('/pacientes', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("Paciente cadastrado com sucesso!");
      navigate('/dashboard'); // Volta para a gestão
    } catch (err) {
      console.error("Erro ao cadastrar:", err);
      alert("Erro ao salvar paciente. Verifique os dados.");
    }
  };

  const inputStyle = {
    width: '100%',
    background: 'transparent',
    border: 'none',
    borderBottom: '1px solid #333',
    color: '#fff',
    padding: '12px 0',
    outline: 'none',
    fontSize: '14px',
    marginBottom: '30px'
  };

  const labelStyle = {
    fontSize: '10px',
    color: '#666',
    letterSpacing: '2px',
    textTransform: 'uppercase' as const
  };

  return (
    <div style={{ backgroundColor: '#000', minHeight: '100vh', color: '#fff', padding: '60px' }}>
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <img src={logoImg} alt="Logo" style={{ width: '50px', marginBottom: '40px', opacity: 0.8 }} />
        
        <h2 style={{ fontFamily: "'Playfair Display', serif", color: '#c5a059', marginBottom: '50px', fontWeight: '300' }}>
          Novo Cadastro de Paciente
        </h2>

        <form onSubmit={handleSubmit}>
          <label style={labelStyle}>Nome Completo</label>
          <input 
            type="text" 
            style={inputStyle} 
            onChange={(e) => setFormData({...formData, nome: e.target.value})} 
            required 
          />

          <label style={labelStyle}>E-mail de Acesso</label>
          <input 
            type="email" 
            style={inputStyle} 
            onChange={(e) => setFormData({...formData, email: e.target.value})} 
            required 
          />

          <label style={labelStyle}>Telefone / WhatsApp</label>
          <input 
            type="text" 
            style={inputStyle} 
            onChange={(e) => setFormData({...formData, telefone: e.target.value})} 
          />

          <label style={labelStyle}>Objetivo Principal</label>
          <input 
            type="text" 
            style={inputStyle} 
            onChange={(e) => setFormData({...formData, objetivo: e.target.value})} 
          />

          <div style={{ display: 'flex', gap: '20px', marginTop: '20px' }}>
            <button type="submit" style={{ 
              backgroundColor: '#c5a059', color: '#000', border: 'none', 
              padding: '12px 30px', cursor: 'pointer', fontWeight: 'bold', borderRadius: '4px' 
            }}>
              FINALIZAR CADASTRO
            </button>
            <button type="button" onClick={() => navigate('/dashboard')} style={{ 
              backgroundColor: 'transparent', color: '#666', border: '1px solid #333', 
              padding: '12px 30px', cursor: 'pointer', borderRadius: '4px' 
            }}>
              CANCELAR
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NovoCadastro;