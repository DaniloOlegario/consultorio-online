import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { ProtectedRoute } from "./components/ProtectedRoute";

import Login from "./pages/Login";
import NutriDashboard from "./pages/NutriDashboard";
import Prontuario from "./pages/Prontuario";
import AdminMaster from "./pages/AdminMaster";
import NovoCadastro from "./pages/NovoCadastro";
import AreaDoPaciente from "./pages/AreaDoPaciente";

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        {/* ROTA PÚBLICA - ÚNICA ENTRADA */}
        <Route path="/login" element={<Login />} />

        {/* ROTAS PROTEGIDAS - NUTRI / TI */}
        <Route
          path="/nutridashboard"
          element={
            <ProtectedRoute roleRequired="NUTRI">
              <NutriDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/novo-cadastro"
          element={
            <ProtectedRoute roleRequired="NUTRI">
              <NovoCadastro />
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

        {/* ROTA PROTEGIDA - MASTER / TI */}
        <Route
          path="/admin-master"
          element={
            <ProtectedRoute roleRequired="TI">
              <AdminMaster />
            </ProtectedRoute>
          }
        />

        {/* ROTA PROTEGIDA - PACIENTE */}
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
