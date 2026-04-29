const pool = require("../config/database");

// Whitelist table names để tránh SQL injection
const ROLE_TABLE_MAP = {
  student: "students",
  teacher: "teachers",
  staff: "staff",
  admin: "admin",
};

class Admin {
  async getAdmin(id, role) {
    const table = ROLE_TABLE_MAP[role];
    if (!table) return null;
    const [result] = await pool.query(`SELECT * FROM ${table} WHERE id = ?`, [id]);
    return result[0];
  }

  async getIncome() {
    const query = `
      SELECT
        students.name AS name,
        classes.name  AS className,
        courses.paid  AS pay,
        studentjoinclass.paidStatus AS status
      FROM students
      JOIN studentjoinclass ON students.id = studentjoinclass.idStudent
      JOIN classes           ON studentjoinclass.idClass = classes.id
      JOIN courses           ON classes.idCourse = courses.id
      WHERE studentjoinclass.paidStatus IS NOT NULL
    `;
    const [result] = await pool.query(query);
    return result;
  }

  async getOutcome() {
    const query = `
      SELECT students.name AS name, classes.name AS className, courses.paidStudent AS prize, studentjoinclass.prizeStatus AS status
      FROM students
      JOIN studentjoinclass ON students.id = studentjoinclass.idStudent
      JOIN classes           ON studentjoinclass.idClass = classes.id
      JOIN courses           ON classes.idCourse = courses.id
      WHERE studentjoinclass.prizeStatus IS NOT NULL

      UNION ALL

      SELECT teachers.name AS name, classes.name AS className, courses.paidTeacher AS prize, teacherjoinclass.prizeStatus AS status
      FROM teachers
      JOIN teacherjoinclass ON teachers.id = teacherjoinclass.idTeacher
      JOIN classes           ON teacherjoinclass.idClass = classes.id
      JOIN courses           ON classes.idCourse = courses.id
      WHERE teacherjoinclass.prizeStatus IS NOT NULL

      UNION ALL

      SELECT teachers.name AS name, classes.name AS className, courses.paidTeacher AS prize, teacherjoinclass.paidStatus AS status
      FROM teachers
      JOIN teacherjoinclass ON teachers.id = teacherjoinclass.idTeacher
      JOIN classes           ON teacherjoinclass.idClass = classes.id
      JOIN courses           ON classes.idCourse = courses.id
      WHERE teacherjoinclass.paidStatus IS NOT NULL

      UNION ALL

      SELECT staff.name AS name, 0 AS className, paid AS prize, managestaff.paidStatus AS status
      FROM staff
      JOIN managestaff ON idStaff = id
      WHERE paidStatus IS NOT NULL

      UNION ALL

      SELECT staff.name AS name, 0 AS className, prize, managestaff.prizeStatus AS status
      FROM staff
      JOIN managestaff ON idStaff = id
      WHERE prizeStatus IS NOT NULL
    `;
    const [result] = await pool.query(query);
    return result;
  }

  // Dùng 1 query duy nhất thay vì 4 query tuần tự
  async getStat() {
    const query = `
      SELECT
        (SELECT COUNT(*) FROM log)      AS countAccess,
        (SELECT COUNT(*) FROM teachers) AS countTeacher,
        (SELECT COUNT(*) FROM students) AS countStudent,
        (SELECT COUNT(*) FROM staff)    AS countStaff
    `;
    const [result] = await pool.query(query);
    return result[0];
  }
}

module.exports = new Admin();
