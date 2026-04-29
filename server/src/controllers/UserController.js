const User = require("../models/User");
const Log = require("../models/Log"); // Fix: thiếu import Log
const { createApiKey } = require("../middleware/useApiKey");
const RegisterLog = require("../models/RegisterLog");
const { createHash, checkPassword } = require("../middleware/usePassword");

// Helper validate các trường bắt buộc
const validateRequired = (fields, res) => {
  for (const [value, msg] of fields) {
    if (!value || value === "") {
      res.status(400).json({ check: false, msg });
      return false;
    }
  }
  return true;
};

class UserController {
  // [GET] /users/login
  async login(req, res) {
    try {
      const { username, userpassword } = req.query;
      if (!validateRequired([
        [username, "Chưa nhập tài khoản"],
        [userpassword, "Chưa nhập mật khẩu"],
      ], res)) return;

      const queryResult = await User.getUser(username);
      if (!queryResult) {
        return res.status(404).json({ check: false, msg: "Tài khoản không tồn tại" });
      }

      const match = await checkPassword(userpassword, queryResult.password);
      if (!match) {
        return res.status(401).json({ check: false, msg: "Sai mật khẩu" });
      }

      return res.json({
        check: true,
        apitoken: createApiKey({ id: queryResult.id, role: queryResult.role }),
        role: queryResult.role,
      });
    } catch (error) {
      console.error("Login error:", error);
      return res.status(500).json({ check: false, msg: "Lỗi máy chủ" });
    }
  }

  // [GET] /users/info
  async getInfo(req, res) {
    try {
      const queryResult = await User.getInfo(res.user.id, res.user.role);
      if (!queryResult) {
        return res.status(404).json({ check: false, msg: "Tài khoản không tồn tại" });
      }
      return res.json({ check: true, data: queryResult });
    } catch (error) {
      console.error("GetInfo error:", error);
      return res.status(500).json({ check: false, msg: "Lỗi máy chủ" });
    }
  }

  // [POST] /users/add
  async addAccount(req, res) {
    try {
      const { username, userpassword, name, email, dob, sex, phone, address, role } = req.body;

      if (!validateRequired([
        [username, "Chưa nhập tài khoản"],
        [userpassword, "Chưa nhập mật khẩu"],
        [name, "Chưa nhập tên"],
        [email, "Chưa nhập email"],
        [dob, "Chưa nhập ngày sinh"],
        [sex, "Chưa nhập giới tính"],
        [phone, "Chưa nhập số điện thoại"],
        [address, "Chưa nhập địa chỉ"],
        [role, "Không có vai trò"],
      ], res)) return;

      const password = await createHash(userpassword);
      const queryResult = await User.addUser(username, password, name, email, dob, sex, phone, address, role);

      if (!queryResult) {
        return res.status(400).json({ check: false, msg: "Tài khoản đã tồn tại" });
      }

      await RegisterLog.addRegisterLog(email, Date.now(), username);
      return res.json({ check: true });
    } catch (error) {
      console.error("AddAccount error:", error);
      return res.status(500).json({ check: false, msg: "Lỗi máy chủ" });
    }
  }

  // [PUT] /users/change
  async changeAccount(req, res) {
    try {
      const { name, email, dob, sex, phone, address } = req.body;

      if (!validateRequired([
        [name, "Chưa nhập tên"],
        [email, "Chưa nhập email"],
        [dob, "Chưa nhập ngày sinh"],
        [sex, "Chưa nhập giới tính"],
        [phone, "Chưa nhập số điện thoại"],
        [address, "Chưa nhập địa chỉ"],
      ], res)) return;

      // Fix: res.id.role → res.user.role
      const queryResult = await User.updateUser(
        res.user.id, name, email, dob, sex, phone, address, res.user.role
      );

      if (queryResult) {
        await Log.addLog(res.user.id, "Chỉnh sửa tài khoản", Date.now(), true);
        return res.json({ check: true, msg: "Thay đổi dữ liệu thành công" });
      } else {
        await Log.addLog(res.user.id, "Chỉnh sửa tài khoản", Date.now(), false);
        return res.status(400).json({ check: false, msg: "Dữ liệu không đổi" });
      }
    } catch (error) {
      await Log.addLog(res.user?.id, "Chỉnh sửa tài khoản", Date.now(), false).catch(() => {});
      console.error("ChangeAccount error:", error);
      return res.status(500).json({ check: false, msg: "Lỗi máy chủ" });
    }
  }
}

module.exports = new UserController();
