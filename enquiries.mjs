import { mkdir, appendFile, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
export const services = ['Full renovation', 'Walk-in shower', 'Design consultation'];
export function validate(input) {
  const errors = {};
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {
    errors: {
      form: 'Enter a valid enquiry.'
    }
  };
  const data = {};
  for (const key of ['name', 'email', 'service', 'message']) data[key] = typeof input[key] === 'string' ? input[key].trim() : '';
  if (data.name.length < 2 || data.name.length > 80) errors.name = 'Use 2–80 characters for your demo name.';
  if (data.email.length > 160 || !/^\S+@\S+\.\S+$/.test(data.email)) errors.email = 'Enter a valid demo email address.';
  if (!services.includes(data.service)) errors.service = 'Choose one of the listed services.';
  if (data.message.length < 10 || data.message.length > 1000) errors.message = 'Tell us a little more, using 10–1,000 characters.';
  return {
    data,
    errors
  };
}
export function enquiryApi(dataDir) {
  let queue = Promise.resolve();
  let recent = [];
  return async (req, res, send) => {
    if (req.url !== '/api/enquiries') return send(404, {
      error: 'Not found'
    });
    if (req.method !== 'POST') return send(405, {
      error: 'Method not allowed'
    });
    const host = req.headers.host;
    if (!/^(127\.0\.0\.1|localhost):\d+$/.test(host || '')) return send(403, {
      error: 'Local host required'
    });
    if (req.headers.origin && ![`http://${host}`].includes(req.headers.origin)) return send(403, {
      error: 'Origin rejected'
    });
    if (!req.headers['content-type']?.startsWith('application/json')) return send(415, {
      error: 'Send JSON'
    });
    recent = recent.filter(t => Date.now() - t < 60000);
    if (recent.length >= 20) return send(429, {
      error: 'Demo limit reached. Try again in a minute.'
    });
    recent.push(Date.now());
    let body = '';
    try {
      for await (const chunk of req) {
        body += chunk;
        if (Buffer.byteLength(body) > 8192) return send(413, {
          error: 'Request too large'
        });
      }
    } catch {
      return send(400, {
        error: 'Request interrupted'
      });
    }
    let input;
    try {
      input = JSON.parse(body);
    } catch {
      return send(400, {
        error: 'Invalid JSON'
      });
    }
    const {
      data,
      errors
    } = validate(input);
    if (Object.keys(errors).length) return send(422, {
      errors
    });
    const record = {
      id: randomUUID(),
      ...data,
      createdAt: new Date().toISOString()
    };
    const write = queue.then(async () => {
      await mkdir(dataDir, {
        recursive: true
      });
      const path = join(dataDir, 'enquiries.jsonl');
      let lines = '';
      try {
        lines = await readFile(path, 'utf8');
      } catch (e) {
        if (e.code !== 'ENOENT') throw e;
      }
      if (lines.trim().split('\n').filter(Boolean).length >= 100) throw Error('Demo storage full');
      await appendFile(path, JSON.stringify(record) + '\n', {
        mode: 0o600
      });
    });
    queue = write.catch(() => {});
    try {
      await write;
      send(201, {
        id: record.id,
        message: 'Saved locally for this demo. No email was sent.'
      });
    } catch {
      send(503, {
        error: 'Local storage is unavailable. Your enquiry was not confirmed; please try later.'
      });
    }
  };
}
