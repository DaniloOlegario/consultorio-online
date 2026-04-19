from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app import models, schemas, auth
from app.database import get_db

router = APIRouter(prefix="/agendamentos", tags=["agendamentos"])

# --- SUAS OUTRAS ROTAS CONTINUAM IGUAIS ---
@router.get("/", response_model=List[schemas.Agendamento])
def listar_agendamentos(
    db: Session = Depends(get_db),
    usuario_atual: models.User = Depends(auth.obter_usuario_atual)
):
    if usuario_atual.tipo == "paciente":
        return db.query(models.Agendamento).filter(models.Agendamento.paciente_id == usuario_atual.id).all()
    return db.query(models.Agendamento).all()