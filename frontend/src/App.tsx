import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute } from "./components/ProtectedRoute"; // Importando sua proteção

import Login from "./pages/Login"; 
import NutriDashboard from "./pages/NutriDashboard";
import Prontuario from "./pages/Prontuario";
import AdminMaster from "./pages/AdminMaster";
import RegistroPaciente from "./pages/RegistroPaciente";
import AreaDoPaciente from "./pages/AreaDoPaciente";

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        {/* ROTAS PÚBLICAS */}
        <Route path="/login" element={<Login />} />
        <Route path="/registro-paciente" element={<RegistroPaciente />} />

        {/* ROTAS PROTEGIDAS - NUTRI */}
        <Route 
          path="/nutridashboard" 
          element={
            <ProtectedRoute roleRequired="NUTRI">
              <NutriDashboard />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/prontuario/:id" 
          element={
            <ProtectedRoute roleRequired="NUTRI">
              <Prontuario />
            </ProtectedRoute>
          } 
        />

        {/* ROTAS PROTEGIDAS - ADMIN (Se houver) */}
        <Route 
          path="/admin-master" 
          element={
            <ProtectedRoute roleRequired="ADMIN">
              <AdminMaster />
            </ProtectedRoute>
          } 
        />

        {/* ROTAS PROTEGIDAS - PACIENTE */}
        <Route 
          path="/area-do-paciente" 
          element={
            <ProtectedRoute roleRequired="PACIENTE">
              <AreaDoPaciente />
            </ProtectedRoute>
          } 
        />
        
        {/* REDIRECIONAMENTO PADRÃO */}
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
};

export default App;