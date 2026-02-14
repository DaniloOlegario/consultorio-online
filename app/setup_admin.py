from app import models, auth
from app.database import SessionLocal, engine

# Cria as tabelas se não existirem
models.Base.metadata.create_all(bind=engine)

db = SessionLocal()

def criar_mestre():
    email_mestre = "danilo_olegario@outlook.com"
    # 1. Verifica se já existe para não duplicar
    usuario = db.query(models.User).filter(models.User.email == email_mestre).first()
    
    if usuario:
        db.delete(usuario) # Vamos resetar para garantir a senha
        db.commit()

    # 2. Cria com o HASH correto (Importante!)
    senha_plana = "sua_senha_aqui" # COLOQUE A SENHA QUE VOCÊ QUER USAR
    novo_admin = models.User(
        nome="Danilo Olegário",
        email=email_mestre,
        hashed_password=auth.gerar_hash_senha(senha_plana),
        tipo="master",
        pago=True
    )
    
    db.add(novo_admin)
    db.commit()
    print(f"Mestre {email_mestre} criado com sucesso!")

if __name__ == "__main__":
    criar_mestre()