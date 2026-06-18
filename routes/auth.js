// // const express = require('express');
// // const passport = require('passport');
// // const router = express.Router();

// // // GET / → redirect to dashboard or login
// // router.get('/', (req, res) => {
// //   res.redirect(req.isAuthenticated() ? '/dashboard' : '/login');
// // });

// // // GET /login
// // router.get('/login', (req, res) => {
// //   if (req.isAuthenticated()) return res.redirect('/dashboard');
// //   const errorMsg = req.session.loginError || null;
// //   delete req.session.loginError;
// //   res.render('login', { error: errorMsg });
// // });

// // // POST /login
// // router.post('/login', (req, res, next) => {
// //   passport.authenticate('local', (err, user, info) => {
// //     if (err) return next(err);
// //     if (!user) {
// //       req.session.loginError = info?.message || 'Login failed.';
// //       return res.redirect('/login');
// //     }
// //     req.logIn(user, (err) => {
// //       if (err) return next(err);
// //       res.redirect('/dashboard');
// //     });
// //   })(req, res, next);
// // });

// // // GET /logout
// // router.get('/logout', (req, res, next) => {
// //   req.logout((err) => {
// //     if (err) return next(err);
// //     req.session.destroy(() => res.redirect('/login'));
// //   });
// // });

// // module.exports = router;




// const express  = require('express');
// const passport = require('passport');
// const bcrypt   = require('bcryptjs');
// const { emailExists, createUser } = require('../data/users');

// const router = express.Router();

// // ─── GET / ────────────────────────────────────────────────────────────────────
// router.get('/', (req, res) => {
//   res.redirect(req.isAuthenticated() ? '/dashboard' : '/login');
// });

// // ─── GET /login ───────────────────────────────────────────────────────────────
// router.get('/login', (req, res) => {
//   if (req.isAuthenticated()) return res.redirect('/dashboard');
//   res.render('login', {
//     error:   req.session.authError   || null,
//     success: req.session.authSuccess || null,
//     tab:     req.session.authTab     || 'login',   // which tab to open on redirect back
//   });
//   delete req.session.authError;
//   delete req.session.authSuccess;
//   delete req.session.authTab;
// });

// // ─── POST /login ──────────────────────────────────────────────────────────────
// router.post('/login', (req, res, next) => {
//   passport.authenticate('local', (err, user, info) => {
//     if (err) return next(err);
//     if (!user) {
//       req.session.authError = info?.message || 'Login failed.';
//       req.session.authTab   = 'login';
//       return res.redirect('/login');
//     }
//     req.logIn(user, (err) => {
//       if (err) return next(err);
//       res.redirect('/dashboard');
//     });
//   })(req, res, next);
// });

// // ─── POST /register ───────────────────────────────────────────────────────────
// router.post('/register', async (req, res) => {
//   const { name, email, password, confirmPassword } = req.body;

//   // Basic validation
//   if (!name || !email || !password) {
//     req.session.authError = 'All fields are required.';
//     req.session.authTab   = 'register';
//     return res.redirect('/login');
//   }
//   if (password !== confirmPassword) {
//     req.session.authError = 'Passwords do not match.';
//     req.session.authTab   = 'register';
//     return res.redirect('/login');
//   }
//   if (password.length < 6) {
//     req.session.authError = 'Password must be at least 6 characters.';
//     req.session.authTab   = 'register';
//     return res.redirect('/login');
//   }
//   if (emailExists(email)) {
//     req.session.authError = 'An account with this email already exists.';
//     req.session.authTab   = 'register';
//     return res.redirect('/login');
//   }

//   try {
//     const passwordHash = await bcrypt.hash(password, 10);
//     createUser({ name, email, passwordHash });

//     req.session.authSuccess = 'Account created! Please sign in.';
//     req.session.authTab     = 'login';
//     res.redirect('/login');
//   } catch (err) {
//     req.session.authError = 'Something went wrong. Please try again.';
//     req.session.authTab   = 'register';
//     res.redirect('/login');
//   }
// });

// // ─── GET /logout ──────────────────────────────────────────────────────────────
// router.get('/logout', (req, res, next) => {
//   req.logout((err) => {
//     if (err) return next(err);
//     req.session.destroy(() => res.redirect('/login'));
//   });
// });

// module.exports = router;



const express  = require('express');
const passport = require('passport');
const bcrypt   = require('bcryptjs');
const User     = require('../models/User');
const { ensureHubspotToken } = require('../services/hubspotAuth');

const router = express.Router();

// ─── GET / ────────────────────────────────────────────────────────────────────
router.get('/', (req, res) => {
  res.redirect(req.isAuthenticated() ? '/dashboard' : '/login');
});

// ─── GET /login ───────────────────────────────────────────────────────────────
router.get('/login', (req, res) => {
  if (req.isAuthenticated()) return res.redirect('/dashboard');
  res.render('login', {
    error:   req.session.authError   || null,
    success: req.session.authSuccess || null,
    tab:     req.session.authTab     || 'login'
  });
  delete req.session.authError;
  delete req.session.authSuccess;
  delete req.session.authTab;
});

// ─── POST /login ──────────────────────────────────────────────────────────────
router.post('/login', (req, res, next) => {
  passport.authenticate('local', (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      req.session.authError = info?.message || 'Login failed.';
      req.session.authTab   = 'login';
      return res.redirect('/login');
    }
    req.logIn(user, (err) => {
      if (err) return next(err);

      ensureHubspotToken(req.user)
        .then(() => res.redirect('/dashboard'))
        .catch((refreshErr) => {
          console.error('HubSpot token refresh on login failed:', refreshErr?.response?.data || refreshErr.message);
          req.session.authError = 'Signed in, but HubSpot could not be refreshed automatically. Please reconnect HubSpot.';
          res.redirect('/dashboard');
        });
    });
  })(req, res, next);
});

// ─── POST /register ───────────────────────────────────────────────────────────
router.post('/register', async (req, res) => {
  const { name, email, password, confirmPassword } = req.body;

  if (!name || !email || !password) {
    req.session.authError = 'All fields are required.';
    req.session.authTab   = 'register';
    return res.redirect('/login');
  }
  if (password !== confirmPassword) {
    req.session.authError = 'Passwords do not match.';
    req.session.authTab   = 'register';
    return res.redirect('/login');
  }
  if (password.length < 6) {
    req.session.authError = 'Password must be at least 6 characters.';
    req.session.authTab   = 'register';
    return res.redirect('/login');
  }

  try {
    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      req.session.authError = 'An account with this email already exists.';
      req.session.authTab   = 'register';
      return res.redirect('/login');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    await User.create({ name: name.trim(), email: email.toLowerCase().trim(), passwordHash });

    req.session.authSuccess = 'Account created! Please sign in.';
    req.session.authTab     = 'login';
    res.redirect('/login');
  } catch (err) {
    console.error('Register error:', err.message);
    req.session.authError = 'Something went wrong. Please try again.';
    req.session.authTab   = 'register';
    res.redirect('/login');
  }
});

// ─── GET /logout ──────────────────────────────────────────────────────────────
router.get('/logout', (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    req.session.destroy(() => res.redirect('/login'));
  });
});

module.exports = router;
