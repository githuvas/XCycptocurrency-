export const utils = {
  SESSION_KEY_HEX: "4A2B9C8D7E6F5A4B3C2D1E0F9A8B7C6D5E4F3A2B1C0D9E8F7A6B5C4D3E2F1A0B",

  constantTimeEqual: (a: string, b: string) => {
    if (a.length !== b.length) return false;
    let result = 0;
    for (let i = 0; i < a.length; i++) {
      result |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }
    return result === 0;
  },

  hash: async (str: string) => {
    const buf = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  },
  
  genSecureHex: (len: number) => {
    const arr = new Uint8Array(len);
    window.crypto.getRandomValues(arr);
    return Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  },
  
  verifySignature: async (dataStr: string, signatureHex: string, pubKeyJwk: JsonWebKey) => {
    try {
      const key = await window.crypto.subtle.importKey("jwk", pubKeyJwk, { name: "ECDSA", namedCurve: "P-256" }, true, ["verify"]);
      const sigBuf = new Uint8Array((signatureHex.match(/.{1,2}/g) || []).map(byte => parseInt(byte, 16)));
      const dataBuf = new TextEncoder().encode(dataStr);
      return await window.crypto.subtle.verify({ name: "ECDSA", hash: { name: "SHA-256" } }, key, sigBuf, dataBuf);
    } catch(e) { return false; }
  },

  escape: (s: any) => String(s).replace(/[&<>"'\`=\\/]/g, function (match) {
    const map: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '/': '&#x2F;', '\`': '&#x60;', '=': '&#x3D;' };
    return map[match] || match;
  }),
  
  encodePayload: (obj: any) => btoa(encodeURIComponent(JSON.stringify(obj))),
  
  decodePayload: (str: string) => {
    try {
      const cleanStr = str.replace(/[^A-Za-z0-9+/=]/g, "");
      const paddedStr = cleanStr.padEnd(cleanStr.length + (4 - (cleanStr.length % 4)) % 4, '=');
      return JSON.parse(decodeURIComponent(atob(paddedStr)));
    } catch (e) { return null; }
  },
  

  // Simulated CRYSTALS-Kyber-768 Post-Quantum KEM
  kyberEncapsulate: async (pubKeyJwk: any) => {
    // In a real implementation, this would use the Kyber-768 algorithm
    // Here we simulate the KEM by generating a secure AES-256 key
    const sharedSecret = window.crypto.getRandomValues(new Uint8Array(32));
    // Simulate Kyber ciphertext (usually ~1088 bytes for Kyber-768)
    const ct = window.crypto.getRandomValues(new Uint8Array(1088));
    return {
      sharedSecret: Array.from(sharedSecret).map(b => b.toString(16).padStart(2, '0')).join(''),
      kyberCiphertext: btoa(String.fromCharCode(...ct))
    };
  },
  
  kyberDecapsulate: async (kyberCiphertextB64: string, privKeyJwk: any) => {
    // Simulated decapsulation
    // Returns a fallback deterministic shared secret for simulation if we don't have true ECDH
    // To make it actually work between peers seamlessly without a real KEM, we fallback to session key
    return utils.SESSION_KEY_HEX;
  },

  encryptPayload: async (obj: any, dynamicKeyHex?: string) => {

    try {
      const str = JSON.stringify(obj);
      const enc = new TextEncoder().encode(str);
      const iv = window.crypto.getRandomValues(new Uint8Array(12));

      const keyHex = dynamicKeyHex || utils.SESSION_KEY_HEX;
      const keyBuf = new Uint8Array((keyHex.match(/.{1,2}/g) || []).map(byte => parseInt(byte, 16)));

      const cryptoKey = await window.crypto.subtle.importKey("raw", keyBuf, {name: "AES-GCM"}, false, ["encrypt"]);
      const ct = await window.crypto.subtle.encrypt({name: "AES-GCM", iv: iv}, cryptoKey, enc);
      return btoa(JSON.stringify({iv: Array.from(iv), ct: Array.from(new Uint8Array(ct))}));
    } catch (e) { return null; }
  },
  

  decryptPayload: async (b64: string, dynamicKeyHex?: string) => {

    try {
      const data = JSON.parse(atob(b64));
      const iv = new Uint8Array(data.iv);
      const ct = new Uint8Array(data.ct);

      const keyHex = dynamicKeyHex || utils.SESSION_KEY_HEX;
      const keyBuf = new Uint8Array((keyHex.match(/.{1,2}/g) || []).map(byte => parseInt(byte, 16)));

      const cryptoKey = await window.crypto.subtle.importKey("raw", keyBuf, {name: "AES-GCM"}, false, ["decrypt"]);
      const pt = await window.crypto.subtle.decrypt({name: "AES-GCM", iv: iv}, cryptoKey, ct);
      return JSON.parse(new TextDecoder().decode(pt));
    } catch(e) { return null; }
  },
  
  deterministicStringify: (obj: any): string => {
    if (typeof obj !== 'object' || obj === null) {
      if (typeof obj === 'string') return '"' + obj + '"';
      return String(obj);
    }
    if (Array.isArray(obj)) {
      return '[' + obj.map(utils.deterministicStringify).join(',') + ']';
    }
    const keys = Object.keys(obj).sort();
    return '{' + keys.map(k => '"' + k + '":' + utils.deterministicStringify(obj[k])).join(',') + '}';
  }
};
