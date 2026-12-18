"""Read-only same frozen GLB/candidate verification; no export/save path is executed."""
import sys
sys.dont_write_bytecode=True
from pipeline import entry
if __name__=='__main__':entry('READONLY')
