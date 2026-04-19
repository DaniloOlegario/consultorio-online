import React from "react";
import { Navigate } from "react-router-dom";

interface Props {
  children: React.ReactNode;
  roleRequired?: string;
}

export const ProtectedRoute = ({ children, roleRequired }: Props) => {
  const userJson = localStorage.getItem("user");

  // 1. Se não houver usuário no LocalStorage, manda para o login (raiz)
  if (!userJson) {
    return <Navigate to="/" />;
  }

  const user = JSON.parse(userJson);

  // 2. Padronização para evitar erros de maiúsculas/minúsculas
  const userRole = user.tipo ? user.tipo.toUpperCase().trim() : "";

  // --- AJUSTE DE TI (SUPER-USER) ---
  // Se você for TI, o sistema te dá "Passe Livre" total.
  // Isso impede que o erro de "Acesso negado" apareça para você.
  if (userRole === "TI") {
    return <>{children}</>;
  }

  // 3. Verificação para os demais cargos (NUTRI, PACIENTE, etc.)
  if (roleRequired) {
    const requiredRole = roleRequired.toUpperCase().trim();

    // Se a página pede MASTER e o usuário for MASTER, ou se baterem exatamente
    const isAuthorized =
      userRole === requiredRole ||
      (requiredRole === "MASTER" && userRole === "MASTER");

    if (!isAuthorized) {
      alert("Acesso negado: Você não tem permissão para esta área.");
      return <Navigate to="/" />;
    }
  }

  return <>{children}</>;
};
