from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.database import Base
import datetime

# --- TABELA DE USUÁRIOS (Nutris e Pacientes) ---
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    tipo = Column(String, default="paciente") # ti, nutri, paciente
    pago = Column(Boolean, default=False)
    data_criacao = Column(DateTime, default=datetime.datetime.utcnow)
    
    # Plano Alimentar Atual: Salvamos aqui para facilitar a exibição rápida no Dashboard
    observacoes = Column(Text, nullable=True)
    
    # Dados Antropométricos de Referência (Geralmente os da última consulta)
    peso = Column(Float, nullable=True)
    altura = Column(Float, nullable=True)
    imc = Column(Float, nullable=True)

    # Relacionamentos (Conecta com as outras tabelas)
    agendamentos = relationship("Agendamento", back_populates="paciente", cascade="all, delete-orphan")
    historico_evolucao = relationship("Evolucao", back_populates="paciente", cascade="all, delete-orphan")
    exames = relationship("Exame", back_populates="paciente", cascade="all, delete-orphan")
    planos = relationship("PlanoAlimentar", back_populates="paciente", cascade="all, delete-orphan")

# --- TABELA DE AGENDAMENTOS ---
class Agendamento(Base):
    __tablename__ = "agendamentos"

    id = Column(Integer, primary_key=True, index=True)
    paciente_id = Column(Integer, ForeignKey("users.id"))
    data = Column(DateTime)
    tipo_consulta = Column(String, default="Presencial")
    status = Column(String, default="confirmado")
    link_meet = Column(String, nullable=True)

    paciente = relationship("User", back_populates="agendamentos")

# --- TABELA DE EVOLUÇÃO (Histórico de Consultas) ---
class Evolucao(Base):
    __tablename__ = "evolucoes"

    id = Column(Integer, primary_key=True, index=True)
    paciente_id = Column(Integer, ForeignKey("users.id"))
    data = Column(DateTime, default=datetime.datetime.utcnow)
    
    # Peso e Composição Corporal do dia da consulta
    peso = Column(Float)
    percentual_gordura = Column(Float, nullable=True)
    massa_magra = Column(Float, nullable=True)

    # Medidas de Fita Métrica (Presencial e Remoto)
    cintura = Column(Float, nullable=True)
    abdomen = Column(Float, nullable=True)
    quadril = Column(Float, nullable=True)
    braco_esq = Column(Float, nullable=True)
    braco_dir = Column(Float, nullable=True)
    coxa_esq = Column(Float, nullable=True)
    coxa_dir = Column(Float, nullable=True)
    
    # Notas específicas desta consulta (essencial para o histórico)
    observacoes = Column(Text, nullable=True) 

    paciente = relationship("User", back_populates="historico_evolucao")

# --- TABELA DE EXAMES (Arquivos PDF/Imagens) ---
class Exame(Base):
    __tablename__ = "exames"

    id = Column(Integer, primary_key=True, index=True)
    paciente_id = Column(Integer, ForeignKey("users.id"))
    nome_arquivo = Column(String)
    caminho_url = Column(String) # Onde o arquivo está salvo (pasta uploads)
    data_upload = Column(DateTime, default=datetime.datetime.utcnow)
    observacao = Column(String, nullable=True)

    paciente = relationship("User", back_populates="exames")

# --- TABELA DE PLANOS ALIMENTARES (Opcional: Para múltiplas dietas) ---
class PlanoAlimentar(Base):
    __tablename__ = "planos_alimentares"

    id = Column(Integer, primary_key=True, index=True)
    paciente_id = Column(Integer, ForeignKey("users.id"))
    data_criacao = Column(DateTime, default=datetime.datetime.utcnow)
    conteudo_json = Column(Text) # Estrutura detalhada da dieta
    ativo = Column(Boolean, default=True)

    paciente = relationship("User", back_populates="planos")

# --- TABELA DE NOTIFICAÇÕES (Alertas do Sistema) ---
class Notificacao(Base):
    __tablename__ = "notificacoes"

    id = Column(Integer, primary_key=True, index=True)
    mensagem = Column(String)
    lida = Column(Boolean, default=False)
    data = Column(DateTime, default=datetime.datetime.utcnow)