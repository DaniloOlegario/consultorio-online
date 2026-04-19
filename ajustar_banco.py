import sqlite3

# Conecta no arquivo com o nome exato da sua pasta
conn = sqlite3.connect('consultorio.Db') 
cursor = conn.cursor()

def adicionar_coluna(tabela, coluna):
    try:
        cursor.execute(f'ALTER TABLE {tabela} ADD COLUMN {coluna} TEXT')
        conn.commit()
        print(f"✅ Sucesso: Coluna '{coluna}' adicionada na tabela '{tabela}'!")
    except sqlite3.OperationalError as e:
        print(f"⚠️ Aviso: Na tabela '{tabela}', a coluna '{coluna}' já existe ou houve erro: {e}")

# Executa para as duas tabelas que o código usa
adicionar_coluna('users', 'observacoes')
adicionar_coluna('evolucoes', 'observacoes')

conn.close()