/* Verschlüsselung für die Musikseite (AES-GCM, Schlüssel aus Passwort per PBKDF2) */
window.MusikKrypto = (function () {
  "use strict";
  const STORE = "musik-schluessel";
  const ITER = 600000;
  const enc = new TextEncoder(), dec = new TextDecoder();

  const toB64 = (bytes) => {
    let s = "";
    for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
    return btoa(s);
  };
  const fromB64 = (s) => Uint8Array.from(atob(s.replace(/\s/g, "")), (c) => c.charCodeAt(0));
  const random = (n) => crypto.getRandomValues(new Uint8Array(n));

  const importKey = (raw) => crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
  async function derive(password, salt) {
    const base = await crypto.subtle.importKey("raw", enc.encode(password.normalize("NFC")), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: fromB64(salt), iterations: ITER }, base, 256);
    const raw = new Uint8Array(bits);
    return { salt, raw: toB64(raw), key: await importKey(raw) };
  }

  async function seal(key, bytes) {
    const iv = random(12);
    const data = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, bytes));
    const out = new Uint8Array(12 + data.length);
    out.set(iv); out.set(data, 12);
    return out;
  }
  const open = async (key, bytes) =>
    new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes.subarray(0, 12) }, key, bytes.subarray(12)));

  const sealList = async (session, tracks) =>
    JSON.stringify({ v: 2, salt: session.salt, data: toB64(await seal(session.key, enc.encode(JSON.stringify(tracks)))) }) + "\n";
  const openList = async (session, box) => JSON.parse(dec.decode(await open(session.key, fromB64(box.data))));

  /* Gemerkter Schlüssel auf diesem Gerät (nicht das Passwort selbst) */
  async function recall(salt) {
    try {
      const s = JSON.parse(localStorage.getItem(STORE));
      return s && s.salt === salt ? { salt, raw: s.raw, key: await importKey(fromB64(s.raw)) } : null;
    } catch (e) { return null; }
  }
  const remember = (s) => { try { localStorage.setItem(STORE, JSON.stringify({ salt: s.salt, raw: s.raw })); } catch (e) {} };
  const forget = () => { try { localStorage.removeItem(STORE); } catch (e) {} };

  return { derive, seal, open, sealList, openList, recall, remember, forget, toB64, fromB64, newSalt: () => toB64(random(16)), random };
})();
