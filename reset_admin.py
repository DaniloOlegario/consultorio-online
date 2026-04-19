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
    # Pega o email do seu .env ou mantém o fixo
    email_alvo = "danilo_olegario@outlook.com"
    
    # Remove o usuário atual para evitar conflitos
    db.query(models.User).filter(models.User.email == email_alvo).delete()
    db.commit()

    senha_teste = "123456" # Coloque a senha que você desejar aqui

    # Mudança de 'master' para 'ti'
    novo_mestre = models.User(
        nome="Danilo Olegário",
        email=email_alvo,
        hashed_password=auth.gerar_hash_senha(senha_teste), 
        tipo="ti",  # Alterado aqui
        pago=True,
        status="ATIVO"
    )
    
    db.add(novo_mestre)
    db.commit()
    db.close()
    print(f"✅ USUÁRIO RESETADO COM SUCESSO!")
    print(f"📧 E-mail: {email_alvo}")
    print(f"🔑 Tipo: ti")
    print(f"🔑 Senha para digitar no React: {senha_teste}")

if __name__ == "__main__":
    reset_usuario()