 require('dotenv').config();
const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const cors = require('cors');

const { connectDB } = require('./src/config/db');
const Attorney = require('./src/models/Attorney');
const User = require('./src/models/User');
const auth = require('./src/middlewares/auth');
const role = require('./src/middlewares/role');
const fs = require('fs');
const multer = require('multer');

// Routes
const apiIndexRoutes = require('./src/routes');

const app = express();

// Connect DB
connectDB().catch((err) => {
  console.error('Failed to connect to MongoDB:', err);
  process.exit(1);
});

// View engine
app.set('views', path.join(__dirname, '..', 'views'));
app.set('view engine', 'ejs');

// Static assets
app.use('/public', express.static(path.join(__dirname, '..', 'public')));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(cors({ origin: true, credentials: true }));
app.use(morgan('dev'));

// Rate limiter for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/auth', authLimiter);


// Basic pages
app.get('/', (req, res) => {
  res.render('login', { title: 'LawPoint | Login or Register' });
});

// Register page
app.get('/register', (req, res) => {
  res.render('register', { title: 'LawPoint | Register' });
});

// Client Home
app.get('/home', (req, res) => {
  res.render('home', { title: 'LawPoint | Home' });
});

// Admin: create attorney form
// Multer for admin uploads (stores under public/images/attorneys)
const adminStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '..', 'public', 'images', 'attorneys');
    try { fs.mkdirSync(dir, { recursive: true }); } catch (e) {}
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const safe = file.originalname.replace(/[^a-z0-9.\- _]/gi, '_');
    cb(null, `${Date.now()}-${safe}`);
  }
});
const adminUpload = multer({ storage: adminStorage, limits: { fileSize: 5 * 1024 * 1024 } });

app.get('/admin/attorneys/new', auth(), role(['admin']), (req, res) => {
  res.render('admin_new_attorney', { title: 'Admin | Create Attorney' });
});

app.post('/admin/attorneys', auth(), role(['admin']), adminUpload.single('profileImage'), async (req, res, next) => {
  try {
    const { name, specialties, experience } = req.body;
    const doc = {
      name,
      specialties: specialties ? specialties.split(',').map(s=>s.trim()).filter(Boolean) : [],
      experience: experience ? Number(experience) : 0
    };
    if (req.file) doc.profileImage = `/public/images/attorneys/${req.file.filename}`;
    const created = await Attorney.create(doc);
    res.redirect('/attorneys');
  } catch (err) {
    next(err);
  }
});

// Attorneys listing
app.get('/attorneys', (req, res) => {
  res.render('attorneys', { title: 'LawPoint | Attorneys' });
});

// Attorney profile
app.get('/attorneys/:id', async (req, res, next) => {
  try {
    const attorney = await Attorney.findById(req.params.id);
    if (!attorney) return res.status(404).render('404', { title: 'Not Found' });
    res.render('attorney', { title: `LawPoint | ${attorney.name}`, attorney });
  } catch (err) {
    next(err);
  }
});

// Static pages
app.get('/about', (req, res) => {
  res.render('about', { title: 'LawPoint | About Us' });
});

app.get('/faqs', (req, res) => {
  res.render('faqs', { title: 'LawPoint | FAQs' });
});

app.get('/contact', (req, res) => {
  res.render('contact', { title: 'LawPoint | Contact & Appointment' });
});

function formatJoinedOn(date) {
  if (!date) return 'Joined recently';
  return `Joined ${date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}`;
}

// Lawyer dashboard
app.get('/lawyer/dashboard', auth(false), async (req, res, next) => {
  try {
    if (!req.user) return res.redirect('/');
    const user = await User.findById(req.user.id).select('name email role createdAt');
    res.render('lawyer-dashboard', {
      title: 'LawPoint | Lawyer Dashboard',
      user: {
        name: user?.name || 'Lawyer',
        email: user?.email || 'Not available',
        joinedOn: formatJoinedOn(user?.createdAt)
      }
    });
  } catch (err) {
    next(err);
  }
});

// Client dashboard
app.get('/client/dashboard', auth(false), async (req, res, next) => {
  try {
    if (!req.user) return res.redirect('/');
    const user = await User.findById(req.user.id).select('name email createdAt');
    const client = {
      name: user?.name || 'Client',
      email: user?.email || 'Not available',
      joinedOn: formatJoinedOn(user?.createdAt)
    };

    res.render('client-dashboard', {
      title: 'LawPoint | Client Dashboard',
      client
    });
  } catch (err) {
    next(err);
  }
});

// My appointments page (clients & lawyers)
app.get('/client/appointments', auth(false), async (req, res, next) => {
  try {
    if (!req.user) return res.redirect('/');
    const user = await User.findById(req.user.id).select('name');
    res.render('client-appointments', {
      title: 'LawPoint | My Appointments',
      clientName: user?.name || 'Client',
      viewerRole: req.user.role
    });
  } catch (err) {
    next(err);
  }
});

// API routes
app.use('/api', apiIndexRoutes);

// 404
app.use((req, res, next) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ message: 'Not Found' });
  }
  res.status(404).render('404', { title: 'Page Not Found' });
});

// Error handler (fallback)
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  if (req.path.startsWith('/api')) {
    return res.status(status).json({ message: err.message || 'Server Error' });
  }
  res.status(status).render('error', { title: 'Error', message: err.message || 'Server Error' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`LawPoint server running on http://localhost:${PORT}`);
});
