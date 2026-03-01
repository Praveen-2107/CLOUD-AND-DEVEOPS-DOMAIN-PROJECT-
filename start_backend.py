"""
BlackForge AI Security Platform – startup helper.

Run with:  python start_backend.py
"""

import subprocess
import sys
from pathlib import Path


def main() -> None:
    """Install requirements (if needed) then launch uvicorn."""
    backend_dir = Path(__file__).parent / "backend"

    print("📦 Installing / verifying Python dependencies…")
    subprocess.run(
        [sys.executable, "-m", "pip", "install", "-r", str(backend_dir / "requirements.txt")],
        check=True,
    )

    print("\n🚀 Starting FastAPI backend on http://localhost:8000 …")
    subprocess.run(
        [sys.executable, "-m", "uvicorn", "app.main:app", "--reload", "--host", "0.0.0.0", "--port", "8000"],
        cwd=str(backend_dir),
        check=True,
    )


if __name__ == "__main__":
    main()
