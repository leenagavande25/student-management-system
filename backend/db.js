const mysql = require("mysql2");

// const db = mysql.createConnection({
//   host: "3307",
//   user: "student_user",   // 👈 new user
//   password: "student_pass", // 👈 password you set above
//   database: "student_db"
// });

const db = mysql.createConnection({
  host: "localhost",
  user: "student_user",   // or root if you prefer
  password: "student_pass", // set the password you created in MySQL
  database: "student_db",
  port: 3306 // change to 3307 if your MySQL is running there
});


module.exports = db;
