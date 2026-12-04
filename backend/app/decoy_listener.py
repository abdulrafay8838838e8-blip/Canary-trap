import socket
import threading

from app.database import SessionLocal
from app.services.alerts import record_alert

HOST, PORT = "0.0.0.0", 9001
BANNER = b"VAULT ADMIN CONSOLE v2.1\r\nPassword: "


def handle(conn, addr):
    ip, port = addr
    data = ""
    with conn:
        conn.settimeout(10)
        try:
            conn.sendall(BANNER)
            data = conn.recv(256).decode(errors="replace").strip()
            conn.sendall(b"\r\nAccess denied.\r\n")
        except (socket.timeout, OSError):
            pass
    with SessionLocal() as db:
        record_alert(db, item_id=None, user_id=None, client_ip=ip,
                     event_type="decoy_socket",
                     detail=f"port {port} sent: {data[:150]!r}")
    print(f"ALERT: decoy hit from {ip}:{port}")


def main():
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as srv:
        srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        srv.bind((HOST, PORT))
        srv.listen()
        print(f"Decoy vault listening on {HOST}:{PORT}")
        while True:
            conn, addr = srv.accept()
            threading.Thread(target=handle, args=(conn, addr), daemon=True).start()


if __name__ == "__main__":
    main()