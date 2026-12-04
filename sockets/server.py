import socket
import sys
import threading

HOST = sys.argv[1] if len(sys.argv) > 1 else "0.0.0.0"
PORT = 9000


def own_ips():
    ips = {"127.0.0.1"}
    try:
        ips.update(socket.gethostbyname_ex(socket.gethostname())[2])
    except OSError:
        pass
    return ips


OWN = own_ips()


def handle(conn, addr):
    client_ip, client_port = addr
    server_ip = conn.getsockname()[0]
    with conn:
        msg = conn.recv(1024).decode(errors="replace")
        local = client_ip in OWN or client_ip == server_ip
        verdict = "LOCAL" if local else "REMOTE"
        print(f"Client {client_ip}:{client_port} -> server {server_ip}:{PORT} "
              f"| msg={msg!r} | {verdict}")
        conn.sendall(f"{verdict} (your IP: {client_ip})".encode())
        conn.recv(1024)  # keeps the connection open so you can run netstat


def main():
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as srv:
        srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        srv.bind((HOST, PORT))
        srv.listen()
        print(f"Listening on {HOST}:{PORT}")
        while True:
            conn, addr = srv.accept()
            threading.Thread(target=handle, args=(conn, addr), daemon=True).start()


if __name__ == "__main__":
    main()