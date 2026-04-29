const pool = require("../config/database");

class Class {
  // Fix N+1: gộp COUNT vào 1 query duy nhất thay vì query riêng cho từng lớp
  async getClasses() {
    const query = `
      SELECT
        c.id,
        c.name,
        c.address,
        c.maxStudent,
        c.startDate,
        c.endDate,
        c.schedule,
        co.name AS courseName,
        t.name  AS teacherName,
        COUNT(DISTINCT sjc.idStudent) AS countStudent
      FROM classes c
      JOIN courses co          ON c.idCourse = co.id
      LEFT JOIN teacherjoinclass tjc ON c.id = tjc.idClass
      LEFT JOIN teachers t          ON tjc.idTeacher = t.id
      LEFT JOIN studentjoinclass sjc ON c.id = sjc.idClass
      GROUP BY c.id, c.name, c.address, c.maxStudent, c.startDate, c.endDate, c.schedule, co.name, t.name
    `;
    const [result] = await pool.query(query);
    return result;
  }

  async getClass(name) {
    const query = `
      SELECT
        c.name,
        c.address,
        c.maxStudent,
        c.startDate,
        c.endDate,
        c.schedule,
        co.name AS courseName,
        t.name  AS teacherName
      FROM classes c
      JOIN courses co               ON c.idCourse = co.id
      LEFT JOIN teacherjoinclass tjc ON c.id = tjc.idClass
      LEFT JOIN teachers t           ON tjc.idTeacher = t.id
      WHERE c.name = ?
    `;
    const [result] = await pool.query(query, [name]);
    return result;
  }

  async addClass(name, idCourse, startDate, endDate, maxStudent, address, schedule) {
    const [existing] = await pool.query("SELECT id FROM classes WHERE name = ?", [name]);
    if (existing.length > 0) return null;

    const [result] = await pool.query(
      `INSERT INTO classes (name, idCourse, startDate, endDate, maxStudent, address, schedule) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, idCourse, new Date(startDate), new Date(endDate), maxStudent, address, schedule]
    );
    return result;
  }

  async updateClass(name, idCourse, startDate, endDate, maxStudent, address, schedule, oldname) {
    const [result] = await pool.query(
      `UPDATE classes SET name = ?, idCourse = ?, startDate = ?, endDate = ?, maxStudent = ?, address = ?, schedule = ? WHERE name = ?`,
      [name, idCourse, new Date(startDate), new Date(endDate), maxStudent, address, schedule, oldname]
    );
    return result.affectedRows > 0;
  }

  async removeClass(name) {
    const [result] = await pool.query("DELETE FROM classes WHERE name = ?", [name]);
    return result;
  }
}

module.exports = new Class();
