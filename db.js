/** Database setup for BizTime. */
const { Pool } = require('pg');

const DB_URI = process.env.DATABASE_URL || 'postgresql:///biztime';
const pool = new Pool({ connectionString: DB_URI });

module.exports = {
  query: (text, params) => pool.query(text, params),
};
