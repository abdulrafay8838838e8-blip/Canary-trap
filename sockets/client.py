import socket
import sys

if len(sys.argv) < 2:
    sys.exit("Usage: python client.py <server_ip> [message]")

ip = sys.argv[1]
message = sys.argv[2] if len(sys.argv) > 2 else "hello"

try:
    with socket.create_connection((ip, 9000), timeout=5) as s:
        s.sendall(message.encode())
        print("Server replied:", s.recv(1024).decode())
        input("Connected. Run netstat now, then press Enter to disconnect...")
except ConnectionRefusedError:
    print(f"Connection refused by {ip}:9000 (nothing is listening there)")
except socket.timeout:
    print("Timed out (a firewall may be blocking the port)")