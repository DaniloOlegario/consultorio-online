import os
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import Column, Integer, String, Float, Boolean, create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from pydantic import BaseModel
from typing import List, Optional
import uvicorn
from passlib.context import CryptContext
from dotenv import load_dotenv

# --- 1. CONFIGURAÇÕES E AMBIENTE ---
load_dotenv()
# O banco ficará na raiz, um nível acima da pasta /app
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATABASE_PATH = os.path.join(BASE_DIR, "consultorio.db")

SQLALCHEMY_DATABASE_URL = f"sqlite:///{DATABASE_PATH}"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# Configuração de Segurança (Hashing)
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# --- 2. MODELO DE BANCO DE DADOS ---
class Usuario(Base):
    __tablename__ = "usuarios"
    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String)
    email = Column(String, unique=True, index=True)
    senha = Column(String) 
    tipo = Column(String)  # 'MASTER', 'NUTRI', 'PACIENTE'
    peso = Column(Float, nullable=True)
    imc_inicial = Column(Float, nullable=True)
    evolucao = Column(String, nullable=True)
    pago = Column(Boolean, default=False)
    data_consulta = Column(String, default="A definir")
    horario_consulta = Column(String, default="--:--")

# Cria as tabelas se não existirem
Base.metadata.create_all(bind=engine)

# --- 3. UTILITÁRIOS ---
def gerar_hash_senha(senha: str):
    return pwd_context.hash(senha)

def verificar_senha(senha_pura, senha_hash):
    return pwd_context.verify(senha_pura, senha_hash)

# --- 4. SCHEMAS DE VALIDAÇÃO (PYDANTIC) ---
class LoginRequest(BaseModel):
    email: str
    senha: str

class RegistroRequest(BaseModel):
    nome: str
    email: str
    senha: str
    peso: float
    altura: float

class UsuarioUpdate(BaseModel):
    evolucao: Optional[str] = None
    peso: Optional[float] = None
    data_consulta: Optional[str] = None
    horario_consulta: Optional[str] = None

# --- 5. CONFIGURAÇÃO DO APP ---
app = FastAPI(title="Nutri API - Dra. Tamires Prado")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# --- 6. ROTAS (ENDPOINTS) ---

@app.post("/auth/login")
def login(req: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(Usuario).filter(Usuario.email == req.email).first()
    
    if not user or not verificar_senha(req.senha, user.senha):
        raise HTTPException(status_code=401, detail="E-mail ou senha incorretos")
    
    return {
        "access_token": "token_valido_nutri", # Em breve substituiremos por JWT real
        "user": {
            "id": user.id,
            "nome": user.nome, 
            "tipo": user.tipo.upper()
        }
    }

@app.post("/auth/registro")
def registrar(req: RegistroRequest, db: Session = Depends(get_db)):
    if db.query(Usuario).filter(Usuario.email == req.email).first():
        raise HTTPException(status_code=400, detail="E-mail já cadastrado")
    
    imc = round(req.peso / (req.altura ** 2), 2)
    novo = Usuario(
        nome=req.nome, email=req.email, 
        senha=gerar_hash_senha(req.senha), # Senha protegida!
        tipo="PACIENTE", peso=req.peso, imc_inicial=imc
    )
    db.add(novo)
    db.commit()
    return {"message": "Sucesso"}

@app.get("/admin/usuarios")
def listar(db: Session = Depends(get_db)):
    return db.query(Usuario).all()

@app.get("/admin/usuarios/{id}")
def buscar(id: int, db: Session = Depends(get_db)):
    return db.query(Usuario).filter(Usuario.id == id).first()

@app.put("/admin/usuarios/{id}")
def atualizar(id: int, dados: UsuarioUpdate, db: Session = Depends(get_db)):
    user = db.query(Usuario).filter(Usuario.id == id).first()
    if not user: raise HTTPException(status_code=404)
    
    if dados.evolucao is not None: user.evolucao = dados.evolucao
    if dados.peso is not None: user.peso = dados.peso
    if dados.data_consulta is not None: user.data_consulta = dados.data_consulta
    if dados.horario_consulta is not None: user.horario_consulta = dados.horario_consulta
    
    db.commit()
    return {"status": "ok"}

# --- 7. START ---
if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)