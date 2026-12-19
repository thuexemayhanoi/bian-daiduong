"""GNU time -v fallback. Measure elapsed wall time and single-child peak RSS."""
import argparse
from pathlib import Path
import resource
import subprocess
import sys
import time

p = argparse.ArgumentParser()
p.add_argument("--out", type=Path, required=True)
p.add_argument("command", nargs=argparse.REMAINDER)
a = p.parse_args()
command = a.command[1:] if a.command[:1] == ["--"] else a.command
if not command:
    p.error("missing command")
start = time.perf_counter()
sub = subprocess.run(command, check=False)
elapsed = time.perf_counter() - start
rss = resource.getrusage(resource.RUSAGE_CHILDREN).ru_maxrss
if sys.platform == "darwin":
    rss = rss // 1024
a.out.write_text(
    f"Elapsed wall seconds: {elapsed:.3f}\n"
    f"Maximum resident set size (kbytes): {rss}\n"
    f"Exit status: {sub.returncode}\n"
    "Peak RSS is for child-process resource usage, not total process-tree memory.\n",
    encoding="utf-8",
)
raise SystemExit(sub.returncode if sub.returncode >= 0 else 128 - sub.returncode)
