"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.userService = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const fileUploder_1 = require("../../../helpers/fileUploder");
const db_1 = __importDefault(require("../../../shared/db"));
const types_1 = require("../../../shared/types");
const crypto_1 = __importDefault(require("crypto"));
/**
 * Create ADMIN
 */
const createAdmin = (req) => __awaiter(void 0, void 0, void 0, function* () {
    const { name, email, password } = req.body;
    const file = req.file;
    if (file) {
        const uploadToCloudinary = yield fileUploder_1.fileUploader.uploadToCloudinary(file);
        req.body.profilePhoto = uploadToCloudinary === null || uploadToCloudinary === void 0 ? void 0 : uploadToCloudinary.secure_url;
    }
    const [existingUserRows] = yield db_1.default.execute('SELECT id FROM User WHERE email = ?', [email]);
    if (existingUserRows.length > 0)
        throw new Error("User with this email already exists");
    const hashedPassword = yield bcryptjs_1.default.hash(password, 10);
    const id = crypto_1.default.randomUUID();
    yield db_1.default.execute('INSERT INTO User (id, name, email, password, profilePhoto, role, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, NOW(3), NOW(3))', [id, name, email, hashedPassword, req.body.profilePhoto || null, types_1.Role.ADMIN]);
    const [newUserRows] = yield db_1.default.execute('SELECT id, name, email, profilePhoto, role, createdAt, updatedAt FROM User WHERE id = ?', [id]);
    return newUserRows[0];
});
/**
 * Create REGULAR USER
 */
const createUser = (req) => __awaiter(void 0, void 0, void 0, function* () {
    const { name, email, password } = req.body;
    const file = req.file;
    if (file) {
        const uploadToCloudinary = yield fileUploder_1.fileUploader.uploadToCloudinary(file);
        req.body.profilePhoto = uploadToCloudinary === null || uploadToCloudinary === void 0 ? void 0 : uploadToCloudinary.secure_url;
    }
    const [existingUserRows] = yield db_1.default.execute('SELECT id FROM User WHERE email = ?', [email]);
    if (existingUserRows.length > 0)
        throw new Error("User with this email already exists");
    const hashedPassword = yield bcryptjs_1.default.hash(password, 10);
    const id = crypto_1.default.randomUUID();
    yield db_1.default.execute('INSERT INTO User (id, name, email, password, profilePhoto, role, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, NOW(3), NOW(3))', [id, name, email, hashedPassword, req.body.profilePhoto || null, types_1.Role.USER]);
    const [newUserRows] = yield db_1.default.execute('SELECT id, name, email, profilePhoto, role, createdAt, updatedAt FROM User WHERE id = ?', [id]);
    return newUserRows[0];
});
/**
 * Get all users (no passwords)
 */
const getAllFromDB = () => __awaiter(void 0, void 0, void 0, function* () {
    const [rows] = yield db_1.default.execute('SELECT id, name, email, role, profilePhoto, createdAt, updatedAt FROM User ORDER BY createdAt DESC');
    return rows;
});
/**
 * Get logged-in user's profile (no password)
 */
const getMyProfile = (user) => __awaiter(void 0, void 0, void 0, function* () {
    if (!(user === null || user === void 0 ? void 0 : user.email))
        throw new Error("Invalid user");
    let userInfo;
    if (user.role === types_1.Role.SPECIALIST) {
        const [specRows] = yield db_1.default.execute('SELECT * FROM Specialist WHERE email = ?', [user.email]);
        if (specRows.length === 0)
            throw new Error("Specialist not found");
        userInfo = specRows[0];
        const [appointments] = yield db_1.default.execute(`
      SELECT a.*, u.id as u_id, u.name as u_name, u.email as u_email, u.profilePhoto as u_profilePhoto
      FROM Appointment a
      JOIN User u ON a.userId = u.id
      WHERE a.specialistId = ?
    `, [userInfo.id]);
        userInfo.appointments = appointments.map((a) => {
            const { u_id, u_name, u_email, u_profilePhoto } = a, appData = __rest(a, ["u_id", "u_name", "u_email", "u_profilePhoto"]);
            return Object.assign(Object.assign({}, appData), { user: { id: u_id, name: u_name, email: u_email, profilePhoto: u_profilePhoto } });
        });
    }
    else {
        const [userRows] = yield db_1.default.execute('SELECT * FROM User WHERE email = ?', [user.email]);
        if (userRows.length === 0)
            throw new Error("User not found");
        userInfo = userRows[0];
        const [appointments] = yield db_1.default.execute(`
      SELECT a.*, s.id as s_id, s.name as s_name, s.email as s_email, s.specialty as s_specialty, s.profilePhoto as s_profilePhoto
      FROM Appointment a
      JOIN Specialist s ON a.specialistId = s.id
      WHERE a.userId = ?
    `, [userInfo.id]);
        userInfo.appointments = appointments.map((a) => {
            const { s_id, s_name, s_email, s_specialty, s_profilePhoto } = a, appData = __rest(a, ["s_id", "s_name", "s_email", "s_specialty", "s_profilePhoto"]);
            return Object.assign(Object.assign({}, appData), { specialist: { id: s_id, name: s_name, email: s_email, specialty: s_specialty, profilePhoto: s_profilePhoto } });
        });
    }
    // remove password field if it exists
    if (userInfo.password) {
        delete userInfo.password;
    }
    return userInfo;
});
/**
 * Delete user (with cascade handling)
 */
const deleteUserById = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const [userRows] = yield db_1.default.execute('SELECT * FROM User WHERE id = ?', [id]);
    if (userRows.length === 0)
        throw new Error("User not found");
    const user = userRows[0];
    const connection = yield db_1.default.getConnection();
    yield connection.beginTransaction();
    try {
        if (user.role === types_1.Role.SPECIALIST) {
            const [specRows] = yield connection.execute('SELECT id FROM Specialist WHERE email = ?', [user.email]);
            if (specRows.length > 0) {
                const specId = specRows[0].id;
                yield connection.execute('DELETE FROM Appointment WHERE specialistId = ?', [specId]);
                yield connection.execute('DELETE FROM Availability WHERE specialistId = ?', [specId]);
                yield connection.execute('DELETE FROM Service WHERE specialistId = ?', [specId]);
                yield connection.execute('DELETE FROM Specialist WHERE id = ?', [specId]);
            }
        }
        yield connection.execute('DELETE FROM Appointment WHERE userId = ?', [id]);
        yield connection.execute('DELETE FROM User WHERE id = ?', [id]);
        yield connection.commit();
        connection.release();
        const { password } = user, userWithoutPassword = __rest(user, ["password"]);
        return userWithoutPassword;
    }
    catch (error) {
        yield connection.rollback();
        connection.release();
        throw error;
    }
});
exports.userService = {
    createAdmin,
    createUser,
    getAllFromDB,
    getMyProfile,
    deleteUserById,
};
