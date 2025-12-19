# Texting Coach

A minimal FastAPI app plus a single-page UI for crafting smooth replies with an Ollama model.

## Prerequisites
- Python 3.10+ (with `pip`)
- Ollama installed locally with the `llama3.1` model pulled

## Setup
```bash
# (Optional) create a virtual environment
python -m venv venv
.\venv\Scripts\activate

# install dependencies
pip install fastapi uvicorn ollama

# start the app (will attempt to start Ollama if not running)
python start_app.py

## Clear cache (force latest HTML/JS/CSS)
1) Hard reload (bypass cache)  
Windows/Linux: `Ctrl + Shift + R`  
macOS: `Cmd + Shift + R`

2) Clear site data in DevTools  
Open DevTools: `F12` (or `Ctrl + Shift + I`)  
Open Command Menu: `Ctrl + Shift + P`  
Type **Clear site data** → Enter  
Reload: `Ctrl + Shift + R`
```

## Run the app
```bash
python -m uvicorn server:app --host 127.0.0.1 --port 8001
```

Then open `http://127.0.0.1:8001/` in your browser. Paste a conversation, pick a tone, and hit "Help me reply." The app will request a response from your local Ollama instance.

## Open from your phone (same Wi-Fi)
1) Restart Uvicorn to listen on your network  
Press Ctrl+C to stop the server, then run:  
```bash
python -m uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```
`0.0.0.0` listens on all interfaces on your LAN.

2) Find your laptop's IPv4 address  
```powershell
ipconfig
```
Look for the IPv4 under your Wi-Fi adapter (e.g., `192.168.1.50` or `10.0.0.12`).

3) Open it on your phone (same Wi-Fi)  
In your phone browser: `http://<your_ipv4>:8001/` (example: `http://192.168.1.50:8001/`).  
If Windows Firewall prompts, allow Python/uvicorn on Private networks. If it doesn't prompt and you can't connect, add an inbound rule for port `8001` on the Private profile.

## Notes
- If you change the model name in `server.py`, ensure it's available in Ollama.
- To bind on all interfaces, swap `--host 127.0.0.1` for `--host 0.0.0.0` (only if you trust your network).
