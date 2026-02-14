from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app import models, schemas, auth
from app.database import get_db

router = APIRouter(prefix="/prontuarios", tags=["prontuarios"])

@router.get("/{paciente_id}", response_model=schemas.Prontuario) # Nome corrigido
def obter_prontuario(
    paciente_id: int,
    db: Session = Depends(get_db),
    usuario_atual: models.User = Depends(auth.obter_usuario_atual)
):
    # Regra: Nutri ou Mestre podem ver qualquer um; Paciente só o dele
    if usuario_atual.tipo == "paciente" and usuario_atual.id != paciente_id:
        raise HTTPException(status_code=403, detail="Acesso negado")
        
    prontuario = db.query(models.Prontuario).filter(models.Prontuario.paciente_id == paciente_id).first()
    if not prontuario:
        raise HTTPException(status_code=404, detail="Prontuário não encontrado")
    return prontuario