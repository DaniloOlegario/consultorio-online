import os
from datetime import datetime, timedelta
from dotenv import load_dotenv
from app.database import SessionLocal
from app.models import User, Agendamento

load_dotenv()

def popular_agendamentos():
    db = SessionLocal()
    try:
        # 1. Busca o paciente João Silva (que criamos no script anterior)
        joao = db.query(User).filter(User.email == "joao@email.com").first()

        if not joao:
            print("❌ Erro: João Silva não encontrado. Rode o popular_pacientes.py primeiro!")
            return

        # 2. Cria um agendamento para amanhã às 14:00
        amanha = datetime.now() + timedelta(days=1)
        data_consulta = amanha.replace(hour=14, minute=0, second=0, microsecond=0)

        nova_consulta = Agendamento(
            data=data_consulta,
            tipo_consulta="Online",
            status="confirmado",
            # Link fixo de teste para a Dra. Tamires
            link_meet="https://meet.google.com/xyz-test-abc"
        )

        # Verifica se já não existe agendamento nesse horário para evitar duplicata
        existe = db.query(Agendamento).filter(Agendamento.data == data_consulta).first()
        
        if not existe:
            db.add(nova_consulta)
            db.commit()
            print(f"✅ Agendamento criado para {joao.nome} em {data_consulta.strftime('%d/%m/%Y %H:%M')}")
            print(f"🔗 Link do Meet: {nova_consulta.link_meet}")
        else:
            print("🟡 Já existe um agendamento para este horário.")

    except Exception as e:
        print(f"❌ Erro ao popular agendamentos: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    popular_agendamentos()