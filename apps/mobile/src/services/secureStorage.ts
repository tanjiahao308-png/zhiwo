import AsyncStorage from '@react-native-async-storage/async-storage';
import CryptoJS from 'crypto-js';
import EncryptedStorage from 'react-native-encrypted-storage';
import { env } from '@/config/env';

const keyName = `${env.encryptionNamespace}.aes-key`;

async function getOrCreateKey(): Promise<string> {
  const existing = await EncryptedStorage.getItem(keyName);
  if (existing) {
    return existing;
  }
  const created = CryptoJS.lib.WordArray.random(32).toString(CryptoJS.enc.Hex);
  await EncryptedStorage.setItem(keyName, created);
  return created;
}

export async function setEncryptedItem<T>(key: string, value: T): Promise<void> {
  const secret = await getOrCreateKey();
  const payload = JSON.stringify(value);
  const encrypted = CryptoJS.AES.encrypt(payload, secret).toString();
  await AsyncStorage.setItem(`${env.encryptionNamespace}.${key}`, encrypted);
}

export async function getEncryptedItem<T>(key: string): Promise<T | null> {
  const secret = await getOrCreateKey();
  const encrypted = await AsyncStorage.getItem(`${env.encryptionNamespace}.${key}`);
  if (!encrypted) {
    return null;
  }
  try {
    const bytes = CryptoJS.AES.decrypt(encrypted, secret);
    const text = bytes.toString(CryptoJS.enc.Utf8);
    return JSON.parse(text) as T;
  } catch {
    await AsyncStorage.removeItem(`${env.encryptionNamespace}.${key}`);
    return null;
  }
}

export async function removeEncryptedItem(key: string): Promise<void> {
  await AsyncStorage.removeItem(`${env.encryptionNamespace}.${key}`);
}
