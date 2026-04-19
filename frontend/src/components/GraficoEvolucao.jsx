import React, {useEffect, useState} from 'react';
import {LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend} from 'recharts';
import axios from 'axios';

const GraficoEvolucao = ({pacienteId}) => {
    const [dados, setDados] = useState([]);

    useEffect(() => {
        const buscarDados = async () => {
            try {
                const response = await axios.get(`http://localhost:8000/paciente/${pacienteId}/grafico-evolucao`);
                setDados(response.data);
            }catch (error) {
                console.error("Erro ao buscar dados do gráfico:", error);
            }
        };

        if (pacienteId) buscarDados();
    }, [pacienteId]);
    return (
    <div style={{ width: '100%', height: 300, backgroundColor: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
      <h3 style={{ color: '#333', marginBottom: '20px', textAlign: 'center' }}>Evolução de Peso</h3>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={dados}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="data" stroke="#888" />
          <YAxis stroke="#888" unit="kg" />
          <Tooltip />
          <Legend />
          {/* Linha do Peso em Dourado para combinar com seu PDF */}
          <Line 
            type="monotone" 
            dataKey="peso" 
            stroke="#C5A059" 
            strokeWidth={3} 
            dot={{ r: 6 }} 
            activeDot={{ r: 8 }} 
            name="Peso Atual (kg)"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default GraficoEvolucao;