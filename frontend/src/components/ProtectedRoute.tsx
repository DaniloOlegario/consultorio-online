import React from 'react'; // Adicione este import [cite: 2026-01-25]
import { Navigate } from 'react-router-dom';

interface Props {
  children: React.ReactNode; // ReactNode é mais abrangente que JSX.Element [cite: 2026-01-25]
  roleRequired?: string;
}

export const ProtectedRoute = ({ children, roleRequired }: Props) => {
  const userJson = localStorage.getItem('user');
  
  if (!userJson) {
    return <Navigate to="/" />;
  }

  const user = JSON.parse(userJson);

  if (roleRequired && user.tipo !== roleRequired) {
    alert("Acesso negado: Você não tem permissão para esta área.");
    return <Navigate to="/dashboard" />;
  }

  return <>{children}</>; // Use fragmentos para garantir o retorno JSX [cite: 2026-01-25]
};