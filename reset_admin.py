import sys
import os

# Garante que o Python encontre a pasta 'app'
sys.path.append(os.getcwd())

from app import models, auth
from app.database import SessionLocal, engine

# Cria as tabelas se não existirem
models.Base.metadata.create_all(bind=engine)

def reset_usuario():
    db = SessionLocal()
    email_alvo = "danilo_olegario@outlook.com"
    
    # Remove o usuário atual para não ter conflito de hash antigo
    db.query(models.User).filter(models.User.email == email_alvo).delete()
    db.commit()

    # Define a senha plana (SEM ESPAÇOS)
    senha_teste = "mestre123" 

    # Cria o novo usuário com o hash gerado pelo SEU módulo auth
    novo_mestre = models.User(
        nome="Danilo Olegário",
        email=email_alvo,
        hashed_password=auth.gerar_hash_senha(senha_teste), # Gera o hash oficial
        tipo="master",
        pago=True
    )
    
    db.add(novo_mestre)
    db.commit()
    db.close()
    print(f"✅ USUÁRIO RESETADO!")
    print(f"📧 E-mail: {email_alvo}")
    print(f"🔑 Senha para digitar no React: {senha_teste}")

if __name__ == "__main__":
    reset_usuario()