from app.database import Base
from sqlalchemy import Column, Integer, String, Float, Boolean

class User(Base):
    __tablename__ = "users"

    # Identificação Básica
    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    
    # O "Coração" do Redirecionamento
    # Aqui salvaremos: 'master', 'nutri' ou 'paciente'
    tipo = Column(String, default="User") 

    # Dados de Saúde (Usados quando o tipo for 'paciente')
    peso = Column(Float, nullable=True)
    altura = Column(Float, nullable=True)
    imc = Column(Float, nullable=True)
    
    # Lógica de Gestão e Meet
    status_pagamento = Column(String, default="pendente") # 'pago' ou 'pendente'
    link_meet = Column(String, nullable=True) # Link exclusivo para videochamadas
    horario_consulta = Column(String, nullable=True)

    # Campo Booleano para filtros rápidos de pagamento
    pago = Column(Boolean, default=False)
    status = Column(String, default='ATIVO')