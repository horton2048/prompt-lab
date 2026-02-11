import subprocess
import sys
import time
import os

# Start server in background
def start_server():
    if sys.platform == 'win32':
        # Windows: use CREATE_NEW_CONSOLE to run in separate window
        proc = subprocess.Popen(
            ['python', 'server.py'],
            creationflags=subprocess.CREATE_NEW_CONSOLE,
            cwd=os.path.dirname(os.path.abspath(__file__))
        )
    else:
        # Unix/Linux/Mac
        proc = subprocess.Popen(
            ['python', 'server.py'],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            cwd=os.path.dirname(os.path.abspath(__file__))
        )
    
    print(f"Server started with PID: {proc.pid}")
    print("Waiting for server to be ready...")
    time.sleep(3)
    print("Server should now be available at http://localhost:8080")
    print("Press any key to stop the server...")
    input()
    proc.terminate()
    print("Server stopped.")

if __name__ == '__main__':
    start_server()
