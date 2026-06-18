// /**
//  * In-memory user store — replace with a real DB later.
//  *
//  * Default credentials:
//  *   username: admin
//  *   password: admin123
//  *
//  * To generate a new hash, run in your project root:
//  *   node -e "const b=require('bcryptjs');console.log(b.hashSync('yourpassword',10))"
//  */

// const users = [
//   {
//     id: '1',
//     name: 'Admin',
//     username: 'admin',
//     // bcrypt hash of "admin123"
//     passwordHash: '$2b$10$xzyB/X/rZR01R0JlOZHqNuh.C5Tb6F/DdbdV1aXlon4hGWEbDrnx2',
//     hubspot: null  // will hold { accessToken, refreshToken, expiresAt } after OAuth
//   }
// ];

// const getUserByUsername = (username) =>
//   users.find(u => u.username === username) || null;

// const getUserById = (id) =>
//   users.find(u => u.id === id) || null;

// const updateUserHubspot = (id, hubspotData) => {
//   const user = getUserById(id);
//   if (user) user.hubspot = hubspotData;
// };

// module.exports = { getUserByUsername, getUserById, updateUserHubspot };




/**
 * In-memory user store.
 * Each user registers themselves — no hardcoded accounts.
 * Swap this module for a real DB (SQLite/Postgres/Mongo) later
 * without touching any route code.
 */
/**
 * In-memory user store.
 * Each user registers themselves — no hardcoded accounts.
 * Swap this module for a real DB (SQLite/Postgres/Mongo) later
 * without touching any route code.
 */

/**
 * In-memory user store.
 * Each user registers themselves — no hardcoded accounts.
 * Swap this module for a real DB (SQLite/Postgres/Mongo) later
 * without touching any route code.
 */

const { randomUUID } = require('crypto');

const users = [];   // { id, name, email, passwordHash, hubspot }

const getUserByEmail    = (email)    => users.find(u => u.email === email.toLowerCase()) || null;
const getUserById       = (id)       => users.find(u => u.id === id) || null;
const emailExists       = (email)    => !!getUserByEmail(email);

const createUser = ({ name, email, passwordHash }) => {
  const user = {
    id:           randomUUID(),
    name:         name.trim(),
    email:        email.toLowerCase().trim(),
    passwordHash,
    hubspot:      null   // filled in after HubSpot OAuth
  };
  users.push(user);
  return user;
};

const updateUserHubspot = (id, hubspotData) => {
  const user = getUserById(id);
  if (user) user.hubspot = hubspotData;
};

module.exports = { getUserByEmail, getUserById, emailExists, createUser, updateUserHubspot };