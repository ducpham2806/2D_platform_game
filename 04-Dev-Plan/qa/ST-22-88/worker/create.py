"""Create one fresh diagnostic GLB, then measure actual bytes. Never use for repeated quality trials."""
import sys
sys.dont_write_bytecode=True
from pipeline import entry
if __name__=='__main__':entry('CREATE')
