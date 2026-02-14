import os
from dotenv import load_dotenv
# Importando do pacote 'app' para não dar erro de módulo
from app.main import SessionLocal, Usuario, gerar_hash_senha 

# Carrega as variáveis do arquivo .env que está na raiz
load_dotenv()

def criar_acessos_doutora():
    db = SessionLocal()
    try:
        # 1. Pegando dados do .env para a Dra. Tamires
        nome_dra = os.getenv("DRA_NOME")
        email_dra = os.getenv("DRA_EMAIL")
        senha_dra = os.getenv("DRA_SENHA")

        # 2. Pegando dados do .env para o Danilo (TI)
        nome_ti = os.getenv("TI_NOME")
        email_ti = os.getenv("TI_EMAIL")
        senha_ti = os.getenv("TI_SENHA")

        # Validação simples se o .env foi lido
        if not email_dra or not email_ti:
            print("❌ ERRO: Verifique se o seu arquivo .env tem as credenciais!")
            return

        # Criando os objetos com senha protegida (Hash)
        usuarios_iniciais = [
            Usuario(
                nome=nome_dra,
                email=email_dra,
                senha=gerar_hash_senha(senha_dra),
                tipo="NUTRI",
                pago=True
            ),
            Usuario(
                nome=nome_ti,
                email=email_ti,
                senha=gerar_hash_senha(senha_ti),
                tipo="MASTER",
                pago=True
            )
        ]

        for user in usuarios_iniciais:
            # Verifica se o e-mail já existe para não dar erro de 'Unique' no SQLite
            existe = db.query(Usuario).filter(Usuario.email == user.email).first()
            if not existe:
                db.add(user)
                print(f"✅ Usuário {user.nome} ({user.tipo}) preparado para criação.")
            else:
                print(f"⚠️ Usuário {user.nome} já existe no banco de dados.")

        db.commit()
        print("\n🚀 PROCESSO CONCLUÍDO: Banco de dados atualizado com segurança!")

    except Exception as e:
        print(f"❌ Ocorreu um erro: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    criar_acessos_doutora()