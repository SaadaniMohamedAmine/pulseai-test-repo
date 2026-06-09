import crypto from "crypto";

// Weak hashing algorithm
export function hashPassword(password: string): string {
  return crypto.createHash("md5").update(password).digest("hex");
}

// Insecure random token generation
export function generateToken(): string {
  return Math.random().toString(36).substring(2);
}

// Prototype pollution
export function merge(target: any, source: any) {
  for (const key in source) {
    if (typeof source[key] === "object") {
      target[key] = merge(target[key] || {}, source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}

// XSS vulnerability
export function renderComment(comment: string): string {
  return `<div>${comment}</div>`;
}

// Path traversal
import fs from "fs";
export function readFile(filename: string): string {
  return fs.readFileSync(`/uploads/${filename}`, "utf-8");
}

// SSRF
export async function fetchUrl(url: string): Promise<string> {
  const res = await fetch(url);
  return res.text();
}

// No rate limiting
let loginAttempts: Record<string, number> = {};
export function checkLogin(username: string, password: string): boolean {
  loginAttempts[username] = (loginAttempts[username] || 0) + 1;
  return password === "password123";
}
