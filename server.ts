import fs from 'fs';
import http from 'http';
import path from 'path';
import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;
const isProd = process.env.NODE_ENV === 'production';

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Maintenance mode switch (active when maintenance.on exists in workspace root)
app.use((req, res, next) => {
  const flagPath = path.resolve(process.cwd(), 'maintenance.on');
  if (!fs.existsSync(flagPath)) return next();

  if (req.path === '/assets/icons/favicon.svg' || req.path === '/favicon.svg') {
    return next();
  }

  const htmlPath = isProd
    ? path.resolve(process.cwd(), 'dist', 'maintenance.html')
    : path.resolve(process.cwd(), 'maintenance.html');

  if (fs.existsSync(htmlPath)) {
    res.status(isProd ? 503 : 200);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    if (isProd) res.setHeader('Retry-After', '3600');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
    return res.sendFile(htmlPath);
  }
  next();
});

// Contact enquiry handler (/api/contact and /contact.php)
const handleContactSubmission = async (req: Request, res: Response) => {
  try {
    const body = req.body || {};
    const fullname = String(body.fullname || '').trim();
    const organisation = String(body.organisation || '').trim();
    const role = String(body.role || '').trim();
    const country = String(body.country || '').trim();
    const email = String(body.email || '').trim();
    const interest = String(body.interest || '').trim();
    const message = String(body.message || '').trim();
    const honey = String(body._honey || '').trim();

    if (honey) {
      if (req.headers['accept']?.includes('text/html')) {
        return res.redirect('/contact?submitted=true');
      }
      return res.json({ success: true, message: 'Enquiry recorded successfully' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const errors: string[] = [];
    if (!fullname) errors.push('Full Name is required.');
    if (!organisation) errors.push('Company / Organisation is required.');
    if (!role) errors.push('Designation / Role is required.');
    if (!country) errors.push('Country is required.');
    if (!email || !emailRegex.test(email)) errors.push('A valid Business Email is required.');
    if (!interest) errors.push('Nature of Interest is required.');
    if (!message || message.length < 20) errors.push('Message must be at least 20 characters.');
    if (message.length > 1000) errors.push('Message must not exceed 1,000 characters.');

    if (errors.length > 0) {
      if (req.headers['accept']?.includes('text/html')) {
        return res.redirect('/contact?error=missing_fields');
      }
      return res.status(400).json({ success: false, error: errors[0], errors });
    }

    const targetEmail = process.env.CONTACT_EMAIL || 'danaleko3@gmail.com';
    const timestamp = new Date().toISOString();
    const enquiryRecord = {
      id: 'enq_' + Date.now(),
      timestamp,
      targetEmail,
      fullname,
      organisation,
      role,
      country,
      email,
      interest,
      message
    };

    // 1. Persist enquiry locally so messages are safely stored
    try {
      const dataDir = path.resolve(process.cwd(), 'data');
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      const dataFile = path.join(dataDir, 'enquiries.json');
      let enquiries = [];
      if (fs.existsSync(dataFile)) {
        try {
          enquiries = JSON.parse(fs.readFileSync(dataFile, 'utf-8'));
        } catch {
          enquiries = [];
        }
      }
      enquiries.unshift(enquiryRecord);
      fs.writeFileSync(dataFile, JSON.stringify(enquiries.slice(0, 100), null, 2), 'utf-8');
      console.log(`[Contact] Enquiry saved from ${fullname} (${organisation}, ${email})`);
    } catch (saveErr) {
      console.error('[Contact] Failed to persist enquiry locally:', saveErr);
    }

    // 2. Respond immediately
    if (req.headers['accept']?.includes('text/html')) {
      return res.redirect('/contact?submitted=true');
    }

    return res.json({ success: true, message: 'Enquiry recorded successfully' });
  } catch (err) {
    console.error('Contact handler error:', err);
    if (req.headers['accept']?.includes('text/html')) {
      return res.redirect('/contact?error=server_error');
    }
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
};

app.post('/api/contact', handleContactSubmission);
app.post('/contact.php', handleContactSubmission);

// View recorded enquiries
app.get('/api/enquiries', (_req: Request, res: Response) => {
  try {
    const dataFile = path.resolve(process.cwd(), 'data', 'enquiries.json');
    if (fs.existsSync(dataFile)) {
      const data = JSON.parse(fs.readFileSync(dataFile, 'utf-8'));
      return res.json(data);
    }
  } catch {}
});

async function main() {
  if (isProd) {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use((req, res, next) => {
      if (req.path === '/maintenance' || req.path === '/maintenance.html') {
        const custom404 = path.join(distPath, '404.html');
        if (fs.existsSync(custom404)) {
          return res.status(404).sendFile(custom404);
        }
        return res.status(404).send('Not Found');
      }
      next();
    });
    app.use(express.static(distPath));

    const routes: Record<string, string> = {
      '/about': 'about.html',
      '/campus': 'campus.html',
      '/campus-3d': 'campus-3d.html',
      '/the-campus': 'campus.html',
      '/services': 'campus.html',
      '/contact': 'contact.html',
    };

    app.use((req, res, next) => {
      const cleanPath = req.path.replace(/\/$/, '') || '/';
      if (routes[cleanPath]) {
        return res.sendFile(path.join(distPath, routes[cleanPath]));
      }
      if (cleanPath === '/') {
        return res.sendFile(path.join(distPath, 'index.html'));
      }
      next();
    });

    app.use((_req, res) => {
      const custom404 = path.join(distPath, '404.html');
      if (fs.existsSync(custom404)) {
        res.status(404).sendFile(custom404);
      } else {
        res.status(404).send('Not Found');
      }
    });

    const prodServer = http.createServer(app);
    prodServer.listen(PORT, '0.0.0.0', () => {
      console.log(`Talonex production server running at http://0.0.0.0:${PORT}`);
    });
  } else {
    // Development mode with Vite middleware (HMR disabled to prevent WebSocket connection failures in iframe)
    const devServer = http.createServer(app);

    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        watch: null,
      },
      appType: 'mpa',
    });
    app.use(vite.middlewares);

    devServer.listen(PORT, '0.0.0.0', () => {
      console.log(`Talonex dev server running at http://0.0.0.0:${PORT}`);
    });
  }
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
