// require('dotenv').config();
// const express = require('express');
// const session = require('express-session');
// const passport = require('passport');
// const path = require('path');

// require('./config/passport')(passport);

// const app = express();

// app.set('view engine', 'ejs');
// app.set('views', path.join(__dirname, 'views'));
// app.use(express.urlencoded({ extended: false }));
// app.use(express.json());
// app.use(express.static(path.join(__dirname, 'public')));

// app.use(session({
//   secret: process.env.SESSION_SECRET || 'dev-secret-change-in-production',
//   resave: false,
//   saveUninitialized: false,
//   cookie: { maxAge: 1000 * 60 * 60 * 24 } // 1 day
// }));

// app.use(passport.initialize());
// app.use(passport.session());

// // Routes
// app.use('/', require('./routes/auth'));
// app.use('/dashboard', require('./routes/dashboard'));
// app.use('/hubspot', require('./routes/hubspot'));
// app.use('/associate', require('./routes/associate'));

// const PORT = process.env.PORT || 3000;
// app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));


require('dotenv').config();
const express    = require('express');
const session    = require('express-session');
const passport   = require('passport');
const path       = require('path');
const MongoStore = require('connect-mongo');
const connectDB  = require('./config/db');


// Connect to MongoDB first, then start server
connectDB().then(() => {

  require('./config/passport')(passport);

  const app = express();

  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, 'views'));
  app.use(express.urlencoded({ extended: false }));
  app.use(express.json());
  app.use(express.static(path.join(__dirname, 'public')));

  // Sessions stored in MongoDB — survive server restarts
  app.use(session({
    secret: process.env.SESSION_SECRET || 'dev-secret-change-in-production',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGO_URI,
      collectionName: 'sessions',
      ttl: 60 * 60 * 24   // 1 day in seconds
    }),
    cookie: { maxAge: 1000 * 60 * 60 * 24 }
  }));

  app.use(passport.initialize());
  app.use(passport.session());


  // Routes
  app.use('/', require('./routes/auth'));
  app.use('/dashboard', require('./routes/dashboard'));
  app.use('/hubspot', require('./routes/hubspot'));
  app.use('/associate', require('./routes/associate'));

  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));

});
