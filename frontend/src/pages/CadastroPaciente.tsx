import React, { useState } from 'react';
import Layout from '../components/Layout'; // Seu layout que acabamos de ajustar

const NovoCadastro = () => {
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    telefone: '',
    objetivo: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Estilo base para os inputs minimalistas
  const inputStyle = {
    width: '100%',
    background: 'transparent',
    border: 'none',
    borderBottom: '1px solid #333',
    color: '#fff',
    padding: '10px 0',
    outline: 'none',
    fontSize: '14px',
    marginBottom: '30px'
  };

  const labelStyle = {
    fontSize: '10px',
    color: '#444',
    letterSpacing: '2px',
    display: 'block',
    marginBottom: '5px'
  };

  return (
    <Layout userNome={localStorage.getItem("user_nome")} userTipo="NUTRI">
      <div style={{ maxWidth: '600px', margin: '0 auto', paddingTop: '40px' }}>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '28px', marginBottom: '40px', fontWeight: '300' }}>
          Novo Cadastro
        </h2>

        <form>
          <div className="row">
            <div className="col-md-12">
              <label style={labelStyle}>NOME COMPLETO</label>
              <input type="text" name="nome" style={inputStyle} onChange={handleChange} />
            </div>
            
            <div className="col-md-6">
              <label style={labelStyle}>E-MAIL</label>
              <input type="email" name="email" style={inputStyle} onChange={handleChange} />
            </div>

            <div className="col-md-6">
              <label style={labelStyle}>TELEFONE</label>
              <input type="text" name="telefone" style={inputStyle} onChange={handleChange} />
            </div>

            <div className="col-md-12">
              <label style={labelStyle}>OBJETIVO DA CONSULTA</label>
              <input type="text" name="objetivo" style={inputStyle} onChange={handleChange} />
            </div>
          </div>

          <button type="submit" style={{ 
            marginTop: '20px', padding: '12px 40px', backgroundColor: 'transparent', 
            color: '#c5a059', border: '1px solid #c5a059', borderRadius: '4px',
            fontSize: '12px', letterSpacing: '2px', cursor: 'pointer', fontWeight: 'bold'
          }}>
            FINALIZAR CADASTRO
          </button>
        </form>
      </div>
    </Layout>
  );
};

export default NovoCadastro;