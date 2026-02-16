# ChatFlux

A minimal FastAPI app plus a single-page UI for crafting smooth replies with the Google Gemini API.

## Prerequisites
- Python 3.10+ (with `pip`)
- A Gemini API key set as `GEMINI_API_KEY`

## Setup
```bash
# (Optional) create a virtual environment
python -m venv venv
.\venv\Scripts\activate

# install dependencies
pip install -r requirements.txt
```

## Set GEMINI_API_KEY (PowerShell)
```powershell
$env:GEMINI_API_KEY="YOUR_API_KEY"
```
To persist across new terminals:
```powershell
setx GEMINI_API_KEY "YOUR_API_KEY"
```
Restart the terminal after using `setx`.

## Run the app
```bash
python start_app.py
```

## Clear cache (force latest HTML/JS/CSS)
1) Hard reload (bypass cache)  
Windows/Linux: `Ctrl + Shift + R`  
macOS: `Cmd + Shift + R`

2) Clear site data in DevTools  
Open DevTools: `F12` (or `Ctrl + Shift + I`)  
Open Command Menu: `Ctrl + Shift + P`  
Type **Clear site data** -> Enter  
Reload: `Ctrl + Shift + R`

## Run with uvicorn directly
```bash
python -m uvicorn server:app --host 127.0.0.1 --port 8001
```

Then open `http://127.0.0.1:8001/` in your browser. Paste a conversation, pick a tone, and hit "Help me reply." The app will request a response from Gemini.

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
- Model: `gemini-2.5-flash`
- Ensure `GEMINI_API_KEY` is set before starting the server.


