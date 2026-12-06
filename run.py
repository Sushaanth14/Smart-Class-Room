import uvicorn
import webbrowser
import threading
import multiprocessing
from backend.main import app

if __name__ == "__main__":
    multiprocessing.freeze_support()

    threading.Timer(
        3.0,
        lambda: webbrowser.open("http://127.0.0.1:8001")
    ).start()

    uvicorn.run(
        app,
        host="127.0.0.1",
        port=8001,
        log_level="info"
    )