import subprocess
import sys


def main():
    cmd = [sys.executable, "-m", "uvicorn", "server:app", "--host", "127.0.0.1", "--port", "8001"]
    print("Starting uvicorn:", " ".join(cmd))
    try:
        subprocess.check_call(cmd)
    except KeyboardInterrupt:
        print("Server stopped.")


if __name__ == "__main__":
    main()
