import os
from pathlib import Path

for _, _, fs in os.walk("."):
    for fn in fs:
        os.rename(fn, fn.replace("upload", "info_edit"))