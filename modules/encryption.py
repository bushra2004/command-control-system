from cryptography.fernet import Fernet
import base64
import os

class SecureCommunicator:
    def __init__(self, key=None):
        self.key = key or Fernet.generate_key()
        self.cipher = Fernet(self.key)
    
    def encrypt_message(self, message):
        """Encrypt any message"""
        if isinstance(message, str):
            message = message.encode()
        encrypted = self.cipher.encrypt(message)
        return base64.urlsafe_b64encode(encrypted).decode()
    
    def decrypt_message(self, encrypted_message):
        """Decrypt any message"""
        encrypted_data = base64.urlsafe_b64decode(encrypted_message.encode())
        return self.cipher.decrypt(encrypted_data).decode()

# Usage example for your existing code
# secure = SecureCommunicator()
# encrypted = secure.encrypt_message("secret command")
# decrypted = secure.decrypt_message(encrypted)