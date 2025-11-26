import socket
import threading
import json
import time

def start_c2_server():
    server = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    server.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    server.bind(('0.0.0.0', 4444))
    server.listen(5)
    print("🎯 C2 Server STARTED on port 4444")
    print("📡 Waiting for client connections...")
    
    while True:
        client_socket, addr = server.accept()
        client_id = f"{addr[0]}:{addr[1]}"
        print(f"✅ REAL CLIENT CONNECTED: {client_id}")
        
        # Send welcome message
        welcome = {'type': 'system', 'message': 'Connected to C2 Server'}
        json_data = json.dumps(welcome).encode('utf-8')
        client_socket.send(len(json_data).to_bytes(4, byteorder='big'))
        client_socket.send(json_data)
        
        # Keep connection alive
        def handle_client(sock, client_id):
            try:
                while True:
                    time.sleep(1)
            except:
                print(f"❌ Client {client_id} disconnected")
        
        thread = threading.Thread(target=handle_client, args=(client_socket, client_id))
        thread.daemon = True
        thread.start()

if __name__ == "__main__":
    start_c2_server()
