import os
from dotenv import load_dotenv
from app.database import SessionLocal
from app.models import User 
from app.auth import gerar_hash_senha 

load_dotenv()

def criar_acessos_doutora():
    db = SessionLocal()
    try:
        # 1. Captura os dados do .env
        # Usei .get() com um valor padrão vazio para evitar que o script quebre
        nome_dra = os.getenv("DRA_NOME", "Dra. Tamires")
        email_dra = os.getenv("DRA_EMAIL")
        senha_dra = os.getenv("DRA_SENHA")

        nome_ti = os.getenv("TI_NOME", "Danilo TI")
        email_ti = os.getenv("TI_EMAIL")
        senha_ti = os.getenv("TI_SENHA")

        # Validação Crítica: Se o e-mail não vier do .env, o script avisa
        if not email_dra or not email_ti:
            print("❌ ERRO: DRA_EMAIL ou TI_EMAIL não encontrados no seu arquivo .env!")
            return

        usuarios_iniciais = [
            User(
                nome=nome_dra,
                email=email_dra,
                hashed_password=gerar_hash_senha(senha_dra),
                tipo="nutri", # Garante que ela entre no dashboard de nutri
                pago=True
            ),
            User(
                nome=nome_ti,
                email=email_ti,
                hashed_password=gerar_hash_senha(senha_ti),
                tipo="ti", 
                pago=True
            )
        ]

        for user in usuarios_iniciais:
            # Busca se o e-mail já existe no banco
            existe = db.query(User).filter(User.email == user.email).first()
            
            if not existe:
                db.add(user)
                print(f"✅ SUCESSO: Usuário {user.nome} ({user.tipo}) criado no banco.")
            else:
                # Se já existe, apenas garante que a senha e o tipo estejam atualizados
                existe.hashed_password = user.hashed_password
                existe.tipo = user.tipo
                print(f"🔄 ATUALIZADO: Dados de {user.nome} sincronizados com o .env.")

        db.commit()
        print("\n🚀 PROCESSO CONCLUÍDO: Todos os acessos estão prontos!")

    except Exception as e:
        print(f"❌ Ocorreu um erro inesperado: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    criar_acessos_doutora()