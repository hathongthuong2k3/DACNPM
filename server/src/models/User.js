const pool = require("../config/database");

// Whitelist table names để tránh SQL injection khi nối chuỗi
const ROLE_TABLE_MAP = {
  student: "students",
  teacher: "teachers",
  staff: "staff",
  admin: "admin",
};

class User {
  async getUser(username) {
    const query = "SELECT * FROM users WHERE username = ?";
    const [rows] = await pool.query(query, [username]);
    return rows[0];
  }

  async checkEmail(email, role) {
    const query = "SELECT * FROM emails WHERE email = ? AND role = ?";
    const [rows] = await pool.query(query, [email, role]);
    return rows.length > 0;
  }

  async getInfo(id, role) {
    const table = ROLE_TABLE_MAP[role];
    if (!table) return null;

    const query = `
      SELECT name, sex, dateofbirth, phone, address, email, image
      FROM ${table}
      JOIN users ON users.id = ${table}.id
      WHERE users.id = ?
    `;
    const [rows] = await pool.query(query, [id]);
    return rows[0];
  }

  async authUser(id, role) {
    const query = "SELECT * FROM users WHERE id = ? AND role = ?";
    const [rows] = await pool.query(query, [id, role]);
    return rows[0];
  }

  async addUser(username, userpassword, name, email, dob, sex, phone, address, role) {
    const table = ROLE_TABLE_MAP[role];
    if (!table) return null;

    // Kiểm tra username đã tồn tại
    const [existing] = await pool.query("SELECT id FROM users WHERE username = ?", [username]);
    if (existing.length > 0) return null;

    // Thêm vào bảng users
    const [res2] = await pool.query(
      "INSERT INTO users (username, password, email, role) VALUES (?, ?, ?, ?)",
      [username, userpassword, email, role]
    );

    // Lấy ID vừa tạo từ insertId thay vì query lại
    const newId = res2.insertId;

    const [res1] = await pool.query(
      `INSERT INTO ${table} (id, name, sex, dateofbirth, phone, address) VALUES (?, ?, ?, ?, ?, ?)`,
      [newId, name, sex, new Date(dob), phone, address]
    );

    return res1 && res2;
  }

  async updateUser(id, name, email, dob, sex, phone, address, role) {
    const table = ROLE_TABLE_MAP[role];
    if (!table) return false;

    const [result] = await pool.query(
      `UPDATE ${table} SET name = ?, dateofbirth = ?, sex = ?, phone = ?, address = ? WHERE id = ?`,
      [name, new Date(dob), sex, phone, address, id]
    );
    await pool.query("UPDATE users SET email = ? WHERE id = ?", [email, id]);

    return result.affectedRows > 0;
  }
}

module.exports = new User();
