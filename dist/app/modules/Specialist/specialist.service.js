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
exports.specialistService = void 0;
const types_1 = require("../../../shared/types");
const fileUploder_1 = require("../../../helpers/fileUploder");
const db_1 = __importDefault(require("../../../shared/db"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const crypto_1 = __importDefault(require("crypto"));
/**
 * Create SPECIALIST
 * - Adds record in User table (role = SPECIALIST)
 * - Adds record in Specialist table
 */
const createSpecialist = (req) => __awaiter(void 0, void 0, void 0, function* () {
    const { name, email, password, specialty } = req.body;
    const file = req.file;
    if (file) {
        const uploadToCloudinary = yield fileUploder_1.fileUploader.uploadToCloudinary(file);
        req.body.profilePhoto = uploadToCloudinary === null || uploadToCloudinary === void 0 ? void 0 : uploadToCloudinary.secure_url;
    }
    const [existingUserRows] = yield db_1.default.execute('SELECT id FROM User WHERE email = ?', [email]);
    if (existingUserRows.length > 0)
        throw new Error("User with this email already exists");
    const [existingSpecialistRows] = yield db_1.default.execute('SELECT id FROM Specialist WHERE email = ?', [email]);
    if (existingSpecialistRows.length > 0)
        throw new Error("Specialist with this email already exists");
    const hashedPassword = yield bcryptjs_1.default.hash(password, 10);
    const userId = crypto_1.default.randomUUID();
    const specialistId = crypto_1.default.randomUUID();
    const connection = yield db_1.default.getConnection();
    yield connection.beginTransaction();
    try {
        yield connection.execute('INSERT INTO User (id, name, email, password, profilePhoto, role, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, NOW(3), NOW(3))', [userId, name, email, hashedPassword, req.body.profilePhoto || null, types_1.Role.SPECIALIST]);
        yield connection.execute('INSERT INTO Specialist (id, name, email, specialty, profilePhoto, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, NOW(3), NOW(3))', [specialistId, name, email, specialty || null, req.body.profilePhoto || null]);
        yield connection.commit();
        connection.release();
        const [newUserRows] = yield db_1.default.execute('SELECT id, name, email, profilePhoto, role, createdAt, updatedAt FROM User WHERE id = ?', [userId]);
        const [newSpecialistRows] = yield db_1.default.execute('SELECT id, name, email, profilePhoto, createdAt, updatedAt FROM Specialist WHERE id = ?', [specialistId]);
        return { user: newUserRows[0], specialist: newSpecialistRows[0] };
    }
    catch (error) {
        yield connection.rollback();
        connection.release();
        throw error;
    }
});
/**
 * Get All Specialists
 */
const getAllSpecialist = () => __awaiter(void 0, void 0, void 0, function* () {
    const [specialists] = yield db_1.default.execute('SELECT * FROM Specialist ORDER BY createdAt DESC');
    if (specialists.length === 0)
        return [];
    const specialistIds = specialists.map((s) => s.id);
    const placeholders = specialistIds.map(() => '?').join(',');
    const [availabilities] = yield db_1.default.execute(`SELECT * FROM Availability WHERE specialistId IN (${placeholders})`, specialistIds);
    const [appointments] = yield db_1.default.execute(`SELECT * FROM Appointment WHERE specialistId IN (${placeholders})`, specialistIds);
    return specialists.map((s) => (Object.assign(Object.assign({}, s), { availability: availabilities.filter((a) => a.specialistId === s.id), appointments: appointments.filter((a) => a.specialistId === s.id) })));
});
/**
 * Get Appointments by Specialist ID
 */
const getAppointmentBySpecialistID = (specialistId) => __awaiter(void 0, void 0, void 0, function* () {
    const [specRows] = yield db_1.default.execute('SELECT * FROM Specialist WHERE id = ?', [specialistId]);
    if (specRows.length === 0)
        throw new Error("Specialist not found");
    const specialist = specRows[0];
    const [appointments] = yield db_1.default.execute(`
    SELECT a.*, 
           u.id as u_id, u.name as u_name, u.email as u_email, u.profilePhoto as u_profilePhoto,
           s.id as s_id, s.name as s_name, s.specialty as s_specialty, s.profilePhoto as s_profilePhoto,
           srv.id as srv_id, srv.name as srv_name, srv.description as srv_description, srv.duration as srv_duration, srv.price as srv_price
    FROM Appointment a
    JOIN User u ON a.userId = u.id
    JOIN Specialist s ON a.specialistId = s.id
    JOIN Service srv ON a.serviceId = srv.id
    WHERE a.specialistId = ?
    ORDER BY a.date DESC
  `, [specialistId]);
    const formattedAppointments = appointments.map((a) => {
        const { u_id, u_name, u_email, u_profilePhoto, s_id, s_name, s_specialty, s_profilePhoto, srv_id, srv_name, srv_description, srv_duration, srv_price } = a, appData = __rest(a, ["u_id", "u_name", "u_email", "u_profilePhoto", "s_id", "s_name", "s_specialty", "s_profilePhoto", "srv_id", "srv_name", "srv_description", "srv_duration", "srv_price"]);
        return Object.assign(Object.assign({}, appData), { user: { id: u_id, name: u_name, email: u_email, profilePhoto: u_profilePhoto }, specialist: { id: s_id, name: s_name, specialty: s_specialty, profilePhoto: s_profilePhoto }, service: { id: srv_id, name: srv_name, description: srv_description, duration: srv_duration, price: srv_price } });
    });
    return {
        specialist,
        totalAppointments: formattedAppointments.length,
        appointments: formattedAppointments,
    };
});
exports.specialistService = {
    createSpecialist,
    getAllSpecialist,
    getAppointmentBySpecialistID,
};
