"""Roda todos os test_*.py: python -P tests-browser/run_all.py (sai com 1 se algum falhar)"""
import subprocess
import sys
from pathlib import Path

pasta = Path(__file__).parent
falhou = []
for arquivo in sorted(pasta.glob("test_*.py")):
    print(f"== {arquivo.name}")
    if subprocess.run([sys.executable, "-P", str(arquivo)]).returncode != 0:
        falhou.append(arquivo.name)
print("Falharam: " + ", ".join(falhou) if falhou else "Todos passaram.")
sys.exit(1 if falhou else 0)
