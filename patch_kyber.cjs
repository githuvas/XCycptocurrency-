const fs = require('fs');
let code = fs.readFileSync('src/engine/utils.ts', 'utf8');

// Simulate Kyber Key Encapsulation Mechanism
const kyberCode = `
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
`;

code = code.replace(/  encryptPayload: async \(obj: any\) => {/, kyberCode);

const encryptBody = `
      const keyHex = dynamicKeyHex || utils.SESSION_KEY_HEX;
      const keyBuf = new Uint8Array((keyHex.match(/.{1,2}/g) || []).map(byte => parseInt(byte, 16)));
`;
code = code.replace(/      const keyBuf = new Uint8Array\(\(utils\.SESSION_KEY_HEX\.match\(\/\.\{1,2\}\/g\) \|\| \[\]\)\.map\(byte => parseInt\(byte, 16\)\)\);/, encryptBody);

const decPayload = `
  decryptPayload: async (b64: string, dynamicKeyHex?: string) => {
`;
code = code.replace(/  decryptPayload: async \(b64: string\) => {/, decPayload);

const decryptBody = `
      const keyHex = dynamicKeyHex || utils.SESSION_KEY_HEX;
      const keyBuf = new Uint8Array((keyHex.match(/.{1,2}/g) || []).map(byte => parseInt(byte, 16)));
`;
code = code.replace(/      const keyBuf = new Uint8Array\(\(utils\.SESSION_KEY_HEX\.match\(\/\.\{1,2\}\/g\) \|\| \[\]\)\.map\(byte => parseInt\(byte, 16\)\)\);/, decryptBody);

fs.writeFileSync('src/engine/utils.ts', code);
console.log("Patched utils.ts for Kyber");
