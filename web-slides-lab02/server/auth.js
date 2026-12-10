import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

function sameText(left, right) {
  const a = createHash('sha256').update(left).digest();
  const b = createHash('sha256').update(right).digest();
  return timingSafeEqual(a, b);
}

export function createAuth(username, password, secret) {
  const sign = (data) => createHmac('sha256', secret).update(data).digest('base64url');

  return {
    login(user, pass) {
      if (typeof user !== 'string' || typeof pass !== 'string' ||
          !sameText(user, username) || !sameText(pass, password)) return null;

      const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
      const payload = Buffer.from(JSON.stringify({
        sub: username, exp: Math.floor(Date.now() / 1000) + 60 * 60
      })).toString('base64url');
      const data = `${header}.${payload}`;
      return `${data}.${sign(data)}`;
    },
    valid(token) {
      if (typeof token !== 'string') return false;
      const parts = token.split('.');
      if (parts.length !== 3) return false;
      const [header, payload, signature] = parts;
      const expected = sign(`${header}.${payload}`);
      if (!sameText(signature, expected)) return false;
      try {
        const metadata = JSON.parse(Buffer.from(header, 'base64url').toString());
        const claims = JSON.parse(Buffer.from(payload, 'base64url').toString());
        return metadata.alg === 'HS256' && metadata.typ === 'JWT' &&
          claims.sub === username && Number.isInteger(claims.exp) &&
          claims.exp > Math.floor(Date.now() / 1000);
      } catch { return false; }
    }
  };
}
