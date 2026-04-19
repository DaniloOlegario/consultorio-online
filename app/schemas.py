from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, List

# --- SCHEMAS DE USUÁRIO ---
class UserBase(BaseModel):
    nome: str
    email: EmailStr
    tipo: str = "paciente"

class UserCreate(UserBase):
    password: str
    peso: Optional[float] = None
    altura: Optional[float] = None
    imc: Optional[float] = None

class RegistroRequest(BaseModel):
    nome: str
    email: str
    senha: str
    peso: float
    altura: float
    imc: float

class UserUpdate(BaseModel):
    nome: Optional[str] = None
    email: Optional[EmailStr] = None
    pago: Optional[bool] = None
    status_pagamento: Optional[str] = None
    peso: Optional[float] = None
    altura: Optional[float] = None
    imc: Optional[float] = None

class User(UserBase):
    id: int
    pago: bool = False
    status_pagamento: Optional[str] = "pendente"
    data_criacao: datetime
    peso: Optional[float] = None
    altura: Optional[float] = None
    imc: Optional[float] = None

    class Config:
        from_attributes = True

# --- SCHEMAS DE TOKEN ---
class Token(BaseModel):
    access_token: str
    token_type: str
    user_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# --- SCHEMAS DE AGENDAMENTO (Onde estava o erro) ---
class AgendamentoBase(BaseModel):
    paciente_id: int
    data: datetime
    tipo_consulta: str = "Online"
    status: str = "confirmado"
    link_meet: Optional[str] = None

class AgendamentoCreate(AgendamentoBase):
    pass

class Agendamento(AgendamentoBase): # Nome exato que o atributo estava buscando
    id: int

    class Config:
        from_attributes = True

# --- SCHEMAS DE PRONTUÁRIO ---
class ProntuarioBase(BaseModel):
    paciente_id: int
    historico: str
    objetivo: Optional[str] = None

class ProntuarioCreate(ProntuarioBase):
    pass

class Prontuario(ProntuarioBase):
    id: int
    data_criacao: datetime

    class Config:
        from_attributes = True

# --- EXTRAS ---
class LoginRequest(BaseModel):
    email: str
    senha: str