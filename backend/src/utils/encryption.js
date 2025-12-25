import CryptoJS from 'crypto-js';
import { config } from '../config/index.js';

const ENCRYPTION_KEY = config.encryption.key;

export const encrypt = (text) => {
  if (!text) return null;
  const encrypted = CryptoJS.AES.encrypt(text, ENCRYPTION_KEY).toString();
  return encrypted;
};

export const decrypt = (encryptedText) => {
  if (!encryptedText) return null;
  const bytes = CryptoJS.AES.decrypt(encryptedText, ENCRYPTION_KEY);
  const decrypted = bytes.toString(CryptoJS.enc.Utf8);
  return decrypted;
};

export const hashPassword = (password) => {
  return CryptoJS.SHA256(password).toString();
};

export const generateSecureToken = () => {
  return CryptoJS.lib.WordArray.random(32).toString();
};
