"""Thin portable Worker CLI wrapper. This is reproduction, not independent oracle."""
import sys,os,subprocess
sys.dont_write_bytecode=True
from pathlib import Path
repo,package,results,transient=map(lambda x:Path(x).absolute(),sys.argv[1:])
subprocess.run([sys.executable,str(package/'run.py'),str(repo),str(results),str(transient)],env=dict(os.environ,PYTHONDONTWRITEBYTECODE='1'),check=True)
print('Worker portable CLI reproduction completed; use audit.py separately for reviewer-authored audit.')
