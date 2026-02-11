#!/usr/bin/env python3
"""
Simple HTTP Server for Prompt-Lab
Run this script to start the local server, then open http://localhost:8000 in your browser
"""
import http.server
import socketserver
import os
import subprocess
import json
import requests
import urllib.parse

PORT = 8888

class MyHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', '*')
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

    def do_POST(self):
        if self.path.startswith('/proxy/'):
            # Extract target URL
            target_path = self.path[7:]  # Remove '/proxy/'
            target_url = f"https://ark.cn-beijing.volces.com/api/v3/{target_path}"
            
            # Read request body
            content_length = int(self.headers['Content-Length'])
            body = self.rfile.read(content_length)
            
            # Extract Authorization header
            auth_header = self.headers.get('Authorization')
            
            try:
                print(f"[Proxy] Forwarding to: {target_url}")
                resp = requests.post(
                    target_url,
                    data=body,
                    headers={
                        'Content-Type': 'application/json',
                        'Authorization': auth_header
                    } if auth_header else {'Content-Type': 'application/json'},
                    timeout=60
                )
                
                self.send_response(resp.status_code)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(resp.content)
            except Exception as e:
                print(f"[Proxy] Error: {e}")
                self.send_response(500)
                self.end_headers()
                self.wfile.write(json.dumps({"error": str(e)}).encode())
        else:
            self.send_response(404)
            self.end_headers()

    def do_GET(self):
        # Proxy GET requests (for polling tasks)
        if self.path.startswith('/proxy/'):
            target_path = self.path[7:]
            target_url = f"https://ark.cn-beijing.volces.com/api/v3/{target_path}"
            
            auth_header = self.headers.get('Authorization')
            
            try:
                print(f"[Proxy GET] Forwarding to: {target_url}")
                resp = requests.get(
                    target_url,
                    headers={'Authorization': auth_header} if auth_header else {},
                    timeout=30
                )
                
                self.send_response(resp.status_code)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(resp.content)
            except Exception as e:
                self.send_response(500)
                self.end_headers()
                self.wfile.write(json.dumps({"error": str(e)}).encode())
            return

        # Auto-bundle on root access
        if self.path in ['/', '/index.html']:
            try:
                subprocess.run(['python', 'bundle.py'], check=True, capture_output=True)
                self.path = '/index-bundled.html'
            except:
                self.path = '/index-bundled.html'
        return super().do_GET()

os.chdir(os.path.dirname(os.path.abspath(__file__)))

with socketserver.TCPServer(("127.0.0.1", PORT), MyHTTPRequestHandler) as httpd:
    print(f"=" * 50)
    print(f"  Prompt-Lab Server Started!")
    print(f"=" * 50)
    print(f"  Access the app at: http://localhost:{PORT}")
    print(f"  Press Ctrl+C to stop")
    print(f"=" * 50)
    print(f"  [Auto-bundle enabled: components auto-compile on refresh]")
    print(f"=" * 50)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n\nServer stopped.")
