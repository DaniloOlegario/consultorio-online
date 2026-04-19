import os
import uvicorn
import datetime
import re  # Novo import para limpeza de texto
from fastapi import FastAPI, Depends, HTTPException, status, Body, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm

from sqlalchemy.orm import Session
from passlib.context import CryptContext
from dotenv import load_dotenv
from fpdf import FPDF 

# Importações de banco e modelos
from app.database import engine, get_db, Base
from app.models import User, Agendamento, Evolucao, Notificacao, PlanoAlimentar
from app.auth import verificar_senha, criar_token_acesso
from app.auth import obter_usuario_atual
from app.routes import agendamentos 
from app.schemas import LoginRequest, RegistroRequest

load_dotenv()

# Cria as tabelas se não existirem
Base.metadata.create_all(bind=engine)
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

app = FastAPI(title="Nutri API - Professional Suite")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(agendamentos.router)

def verificar_senha(p, h): return pwd_context.verify(p, h)

# --- FUNÇÃO AUXILIAR PARA LIMPAR EMOJIS ---
def limpar_texto_para_pdf(texto):
    if not texto:
        return ""
    # Remove emojis e caracteres especiais que não existem na fonte Helvetica/Latin-1
    # Mantém letras, números, acentuação comum e pontuação
    texto_sem_emojis = re.sub(r'[^\x00-\x7F\x80-\xFF]', '', texto)
    return texto_sem_emojis.encode('latin-1', 'replace').decode('latin-1')

# --- 1. AUTENTICAÇÃO ---
@app.post("/auth/login")
def login(req: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email).first()
    senha_db = getattr(user, "hashed_password", getattr(user, "senha", None))
    
    if not user or not verificar_senha(req.senha, senha_db):
        raise HTTPException(status_code=401, detail="Credenciais inválidas")
    
    token_real = criar_token_acesso(data={"sub": user.email})
    
    return {
        "access_token": token_real, 
        "token_type": "bearer",
        "user": {
            "id": user.id, 
            "nome": user.nome, 
            "tipo": user.tipo.upper()
        }
    }

# --- 2. LISTAGEM DE PACIENTES ---
@app.get("/admin/usuarios")
def listar_pacientes_nutri(db: Session = Depends(get_db)):
    pacientes = db.query(User).filter(User.tipo.ilike("paciente")).all()
    resultado = []
    hoje = datetime.datetime.now().replace(hour=0, minute=0, second=0, microsecond=0)

    for p in pacientes:
        prox = db.query(Agendamento).filter(
            Agendamento.paciente_id == p.id, 
            Agendamento.data >= hoje
        ).order_by(Agendamento.data.asc()).first()

        imc_val = p.imc if p.imc and p.imc > 0 else getattr(p, "imc_inicial", 0)

        resultado.append({
            "id": p.id, 
            "nome": p.nome, 
            "email": p.email,
            "peso": p.peso or 0, 
            "imc_inicial": imc_val or 0,
            "pago": p.pago,
            "data_consulta": prox.data.strftime("%d/%m/%Y") if prox else "A definir"
        })
    return resultado

# --- 3. PRONTUÁRIO DETALHADO ---
@app.get("/paciente/dados/{user_id}")
def prontuario_detalhado(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user: 
        raise HTTPException(status_code=404, detail="Paciente não encontrado")
    
    evolucao = db.query(Evolucao).filter(Evolucao.paciente_id == user_id).order_by(Evolucao.data.asc()).all()
    
    prox = db.query(Agendamento).filter(
        Agendamento.paciente_id == user_id, 
        Agendamento.data >= datetime.datetime.now()
    ).order_by(Agendamento.data.asc()).first()

    obs_final = user.observacoes 
    if not obs_final:
        ultima_nota = db.query(Evolucao).filter(
            Evolucao.paciente_id == user_id, 
            Evolucao.observacoes != None,
            Evolucao.observacoes != ""
        ).order_by(Evolucao.id.desc()).first()
        obs_final = ultima_nota.observacoes if ultima_nota else ""

    imc_atual = user.imc if (user.imc and user.imc > 0) else getattr(user, "imc_inicial", 0)

    return {
        "id": user.id,
        "nome": user.nome,
        "peso": user.peso,
        "altura": user.altura,
        "imc": imc_atual,
        "pago": user.pago,
        "observacoes": obs_final,
        "data_consulta": prox.data.strftime("%d/%m") if prox else "",
        "horario_consulta": prox.data.strftime("%H:%M") if prox else "",
        "historico_completo": [ 
            {
                "data": e.data.strftime("%d/%m"), 
                "peso": e.peso,
                "cintura": e.cintura,
                "abdomen": e.abdomen,
                "quadril": e.quadril,
                "braco_esq": e.braco_esq,
                "braco_dir": e.braco_dir,
                "coxa_esq": e.coxa_esq,
                "coxa_dir": e.coxa_dir
            } for e in evolucao
        ]
    }

# --- 4. REGISTRO DE EVOLUÇÃO ---
@app.post("/paciente/evolucao/{user_id}")
def registrar_evolucao(user_id: int, dados: dict = Body(...), db: Session = Depends(get_db)):
    try:
        user = db.query(User).filter(User.id == user_id).first()
        if not user: raise HTTPException(status_code=404)

        if "observacoes" in dados:
            user.observacoes = dados.get("observacoes")
            db.commit()
            return {"status": "notas_atualizadas"}

        peso_novo = dados.get("peso")
        altura_nova = dados.get("altura")

        nova_evolucao = Evolucao(
            paciente_id=user_id, 
            peso=float(peso_novo) if peso_novo else user.peso, 
            cintura=dados.get("cintura"),
            abdomen=dados.get("abdomen"),
            quadril=dados.get("quadril"),
            braco_esq=dados.get("braco_esq"),
            braco_dir=dados.get("braco_dir"),
            coxa_esq=dados.get("coxa_esq"),
            coxa_dir=dados.get("coxa_dir"),
            data=datetime.datetime.now()
        )
        db.add(nova_evolucao)
        
        if peso_novo is not None: user.peso = float(peso_novo)
        if altura_nova is not None: user.altura = float(altura_nova)

        if user.peso and user.altura and user.altura > 0:
            user.imc = round(user.peso / (user.altura ** 2), 2)

        db.commit()
        db.refresh(user)
        return {"status": "sucesso", "novo_peso": user.peso, "imc": user.imc}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    
# --- 4.1 Rota dos Gráficos ---
@app.get("/paciente/{paciente_id}/grafico-evolucao")
def obter_dados_grafico(paciente_id: int, db: Session = Depends(get_db)):
    evolucoes = db.query(Evolucao).filter(Evolucao.paciente_id == paciente_id).order_by(Evolucao.data.asc()).all()
    dados_grafico = []
    for e in evolucoes:
        dados_grafico.append({
            "data": e.data.strftime("%d/%m"), 
            "peso": e.peso,
            "massa_magra": e.massa_magra,
            "gordura": e.percentual_gordura
        })
    return dados_grafico

# --- 5. AGENDAMENTO ---
@app.post("/paciente/agendar/{user_id}")
def agendar_consulta(user_id: int, dados: dict = Body(...), db: Session = Depends(get_db)):
    try:
        data_str = dados.get("data_consulta", "").strip()
        hora_str = dados.get("horario_consulta", "").strip()
        if not data_str or not hora_str:
            raise HTTPException(status_code=400, detail="Data e hora são obrigatórios")

        ano_atual = datetime.datetime.now().year
        data_completa = f"{data_str}/{ano_atual} {hora_str}"
        
        try:
            data_formatada = datetime.datetime.strptime(data_completa, "%d/%m/%Y %H:%M")
        except ValueError:
            data_formatada = datetime.datetime.strptime(data_completa, "%m/%d/%Y %H:%M")

        db.query(Agendamento).filter(
            Agendamento.paciente_id == user_id, 
            Agendamento.data >= datetime.datetime.now().replace(hour=0, minute=0)
        ).delete()

        novo_agendamento = Agendamento(paciente_id=user_id, data=data_formatada)
        db.add(novo_agendamento)
        db.commit()
        return {"status": "sucesso", "data": data_formatada.strftime("%d/%m/%Y %H:%M")}
    except Exception:
        db.rollback()
        raise HTTPException(status_code=400, detail="Erro ao processar agendamento")

# --- 6. PDF DO PLANO ALIMENTAR (Versão Estável) ---
@app.get("/paciente/pdf/{paciente_id}")
async def gerar_pdf_plano(
    paciente_id: int, 
    db: Session = Depends(get_db), 
    usuario_logado: User = Depends(obter_usuario_atual)
):
    paciente = db.query(User).filter(User.id == paciente_id).first()
    if not paciente:
        raise HTTPException(status_code=404, detail="Paciente não encontrado")

    ultima_evolucao = db.query(Evolucao).filter(Evolucao.paciente_id == paciente_id).order_by(Evolucao.id.desc()).first()

    pdf = FPDF()
    pdf.add_page()
    
    BASE_DIR = os.path.dirname(os.path.abspath(__file__))
    caminho_logo = os.path.join(BASE_DIR, "..", "frontend", "src", "assets", "logo.jpeg")
    
    pdf.set_fill_color(0, 0, 0)
    pdf.rect(0, 0, 210, 45, 'F')
    
    try:
        pdf.image(caminho_logo, x=10, y=8, w=30)
    except Exception as e:
        print(f"Erro logo: {e}")

    pdf.set_text_color(197, 160, 89)
    pdf.set_font("Helvetica", "B", 16)
    pdf.set_y(15) 
    pdf.cell(0, 10, "DRA. TAMIRES PRADO", ln=True, align='C')
    pdf.set_font("Helvetica", "", 10)
    pdf.cell(0, 10, "Nutrição Clínica e Esportiva", ln=True, align='C')
    
    pdf.ln(20)
    pdf.set_text_color(0, 0, 0)
    pdf.set_font("Helvetica", "B", 12)
    pdf.cell(0, 10, f"Plano Alimentar: {paciente.nome}", ln=True)
    pdf.set_font("Helvetica", "", 10)
    pdf.cell(0, 10, f"Data: {datetime.datetime.now().strftime('%d/%m/%Y')}", ln=True)
    
    pdf.ln(5)
    pdf.set_draw_color(197, 160, 89)
    pdf.line(10, pdf.get_y(), 200, pdf.get_y())
    pdf.ln(10)
    
    pdf.set_font("Helvetica", "B", 11)
    pdf.cell(0, 10, "AVALIAÇÃO ATUAL", ln=True)
    pdf.set_font("Helvetica", "", 10)
    
    peso_pdf = ultima_evolucao.peso if (ultima_evolucao and ultima_evolucao.peso) else (paciente.peso or "--")
    pdf.cell(50, 10, f"Peso: {peso_pdf} kg", ln=False)
    pdf.cell(50, 10, f"Altura: {paciente.altura or '--'} m", ln=False)
    pdf.cell(50, 10, f"IMC: {paciente.imc or '--'}", ln=True)
    
    pdf.ln(10)
    pdf.set_fill_color(245, 245, 245)
    pdf.set_font("Helvetica", "B", 11)
    pdf.cell(0, 10, " ORIENTAÇÕES E PLANO ALIMENTAR", ln=True, fill=True)
    pdf.ln(5)
    pdf.set_font("Helvetica", "", 10)
    
    # Limpeza de emojis para evitar erro no PDF
    texto_corrigido = limpar_texto_para_pdf(paciente.observacoes if paciente.observacoes else "Plano em fase de elaboração.")
    pdf.multi_cell(0, 7, texto_corrigido)
    
    pdf_output = pdf.output()
    content_bytes = bytes(pdf_output) if not isinstance(pdf_output, str) else pdf_output.encode('latin-1')

    return Response(
        content=content_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename=Plano_{paciente.nome}.pdf",
            "Access-Control-Expose-Headers": "Content-Disposition"
        }
    )

# --- 7. OUTRAS ROTAS ADMIN ---
@app.post("/pacientes/cadastrar")
def cadastrar_novo_paciente(dados: dict = Body(...), db: Session = Depends(get_db)):
    try:
        existe = db.query(User).filter(User.email == dados.get("email")).first()
        if existe: raise HTTPException(status_code=400, detail="E-mail já cadastrado")
        
        novo = User(
            nome=dados.get("nome"),
            email=dados.get("email"),
            tipo="paciente",
            hashed_password=pwd_context.hash("123456"),
            pago=False, peso=0, altura=0, imc=0
        )
        db.add(novo)
        db.commit()
        return {"status": "sucesso", "id": novo.id}
    except Exception:
        db.rollback()
        raise HTTPException(status_code=500)

@app.get("/admin/ti/notificacoes")
def listar_notificacoes(db: Session = Depends(get_db)):
    return db.query(Notificacao).order_by(Notificacao.data.desc()).limit(10).all()

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)