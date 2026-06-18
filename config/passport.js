// const LocalStrategy = require('passport-local').Strategy;
// const bcrypt = require('bcryptjs');
// const { getUserByUsername, getUserById } = require('../data/users');

// module.exports = (passport) => {
//   passport.use(new LocalStrategy(
//     { usernameField: 'username' },
//     async (username, password, done) => {
//       try {
//         const user = getUserByUsername(username);
//         if (!user) {
//           return done(null, false, { message: 'No account found with that username.' });
//         }

//         const isMatch = await bcrypt.compare(password, user.passwordHash);
//         if (!isMatch) {
//           return done(null, false, { message: 'Incorrect password.' });
//         }

//         return done(null, user);
//       } catch (err) {
//         return done(err);
//       }
//     }
//   ));

//   passport.serializeUser((user, done) => done(null, user.id));
//   passport.deserializeUser((id, done) => {
//     const user = getUserById(id);
//     done(null, user || false);
//   });
// };



const LocalStrategy = require('passport-local').Strategy;
const bcrypt        = require('bcryptjs');
  // const { getUserByEmail, getUserById } = require('../data/users');
const User          = require('../models/User');

module.exports = (passport) => {
  passport.use(new LocalStrategy(
    { usernameField: 'email' },          // we use email, not username
    async (email, password, done) => {
      try {
        // const user = getUserByEmail(email);
        const user = await User.findOne({ email: email.toLowerCase().trim() });
        if (!user) return done(null, false, { message: 'No account found with that email.' });

        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if (!isMatch) return done(null, false, { message: 'Incorrect password.' });

        return done(null, user);
      } catch (err) {
        return done(err);
      }
    }
  ));

    // passport.serializeUser((user, done)   => done(null, user.id));
    // passport.deserializeUser((id, done)   => done(null, getUserById(id) || false));

  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser(async (id, done) => {
    try {
      const user = await User.findById(id).lean();
      done(null, user || false);
    } catch (err) {
      done(err);
    }
  });
};