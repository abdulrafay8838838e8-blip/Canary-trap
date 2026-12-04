import os
import bcrypt
from cryptography.fernet import Fernet
from dotenv import load_dotenv

load_dotenv()

fernetKey = os.environ["FERNET_KEY"].encode()
cipher = Fernet(fernetKey)


def encrypt(plaintext: str) -> str:
    return cipher.encrypt(plaintext.encode("utf-8")).decode("utf-8")


def decrypt(ciphertext: str) -> str:
    return cipher.decrypt(ciphertext.encode("utf-8")).decode("utf-8")


def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")


def verify_password(password: str, passwordHash: str) -> bool:
    return bcrypt.checkpw(password.encode("utf-8"), passwordHash.encode("utf-8"))
