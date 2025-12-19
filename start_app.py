import subprocess
import sys
import time


def ensure_ollama():
    """Best-effort: start `ollama serve` if not already running."""
    print("Checking Ollama ...")
    try:
        subprocess.check_output(["ollama", "list"], stderr=subprocess.DEVNULL, timeout=2)
        print("Ollama is already running.")
        return
    except Exception:
        print("Ollama not responding; attempting to start it...")

    try:
        subprocess.Popen(
            ["ollama", "serve"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            creationflags=subprocess.CREATE_NEW_PROCESS_GROUP if hasattr(subprocess, "CREATE_NEW_PROCESS_GROUP") else 0,
        )
        time.sleep(2)
        print("Started ollama serve (background).")
    except Exception:
        print("Warning: could not start ollama; ensure it's installed and on PATH", file=sys.stderr)


def main():
    ensure_ollama()
    cmd = [sys.executable, "-m", "uvicorn", "server:app", "--host", "127.0.0.1", "--port", "8001"]
    print("Starting uvicorn:", " ".join(cmd))
    try:
        subprocess.check_call(cmd)
    except KeyboardInterrupt:
        print("Server stopped.")


if __name__ == "__main__":
    main()
