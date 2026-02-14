from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, List

# --- SCHEMAS DE USUÁRIO (Unificado) ---
class UserBase(BaseModel):
    nome: str
    email: EmailStr
    tipo: str  # 'master', 'nutri', ou 'paciente'

class UserCreate(UserBase):
    email: str
    password: str

class UserUpdate(BaseModel):
    nome: Optional[str] = None
    email: Optional[EmailStr] = None
    pago: Optional[bool] = None
    status_pagamento: Optional[str] = None

class User(UserBase):
    id: int
    pago: bool = False
    status_pagamento: Optional[str] = "pendente"
    data_criacao: datetime

    class Config:
        from_attributes = True # Permite ler do banco de dados (SQLAlchemy)

# --- SCHEMAS DE TOKEN (Autenticação) ---
class Token(BaseModel):
    access_token: str
    token_type: str
    user_type: str # Para o React saber se manda pro Dashboard Master ou Nutri

class TokenData(BaseModel):
    email: Optional[str] = None

# --- SCHEMAS DE PRONTUÁRIO ---
class ProntuarioBase(BaseModel):
    paciente_id: int
    historico: str
    objetivo: Optional[str] = None

class ProntuarioCreate(ProntuarioBase):
    pass

class Prontuario(ProntuarioBase): # Nome corrigido: Adeus 'Pronturaio'!
    id: int
    data_criacao: datetime

    class Config:
        from_attributes = True

# --- SCHEMAS DE AGENDAMENTO ---
class AgendamentoBase(BaseModel):
    paciente_id: int
    data_hora: datetime
    status: str = "agendado"

class AgendamentoCreate(AgendamentoBase):
    pass

class Agendamento(AgendamentoBase):
    id: int

    class Config:
        from_attributes = True