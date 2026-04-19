import os
from dotenv import load_dotenv
from app.database import SessionLocal
from app.models import User
from app.auth import gerar_hash_senha

load_dotenv()

def popular_pacientes():
    db = SessionLocal()
    try:
        pacientes = [
            {"nome": "João Silva", "email": "joao@email.com", "peso": 85.5, "altura": 1.75},
            {"nome": "Maria Oliveira", "email": "maria@email.com", "peso": 62.0, "altura": 1.65},
            {"nome": "Carlos Souza", "email": "carlos@email.com", "peso": 98.2, "altura": 1.80}
        ]

        print("🚀 Populando pacientes de teste...")

        for p in pacientes:
            existe = db.query(User).filter(User.email == p["email"]).first()
            if not existe:
                imc_calc = round(p["peso"] / (p["altura"] ** 2), 2)
                novo_p = User(
                    nome=p["nome"],
                    email=p["email"],
                    hashed_password=gerar_hash_senha("123456"),
                    tipo="paciente",
                    peso=p["peso"],
                    altura=p["altura"],
                    imc=imc_calc,
                    pago=True
                )
                db.add(novo_p)
                print(f"✅ {p['nome']} cadastrado.")
        
        db.commit()
        print("\n✨ Sucesso! Atualize o dashboard da Dra.")
    except Exception as e:
        print(f"❌ Erro: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    popular_pacientes()