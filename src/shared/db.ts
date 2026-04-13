import mysql from 'mysql2/promise';
import config from '../config';

const db = mysql.createPool({
  uri: config.database_url as string,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export default db;
