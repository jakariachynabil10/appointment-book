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
exports.appointmentService = void 0;
const db_1 = __importDefault(require("../../../shared/db"));
const crypto_1 = __importDefault(require("crypto"));
const types_1 = require("../../../shared/types");
const createAppointment = (req) => __awaiter(void 0, void 0, void 0, function* () {
    const { userId, specialistId, serviceId, date, startTime, endTime } = req.body;
    const appointmentDate = new Date(date);
    const start = new Date(startTime);
    const end = new Date(endTime);
    // ✅ Check if specialist already booked at that time
    const [conflictRows] = yield db_1.default.execute(`
    SELECT id FROM Appointment 
    WHERE specialistId = ? 
      AND date = DATE(?) 
      AND startTime <= ? 
      AND endTime >= ?
  `, [specialistId, appointmentDate, end, start]);
    if (conflictRows.length > 0) {
        throw new Error("The specialist is already booked during this time slot");
    }
    const id = crypto_1.default.randomUUID();
    yield db_1.default.execute(`
    INSERT INTO Appointment (id, userId, specialistId, serviceId, status, date, startTime, endTime, createdAt, updatedAt) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(3), NOW(3))
  `, [id, userId, specialistId, serviceId, types_1.AppointmentStatus.PENDING, appointmentDate, start, end]);
    const [rows] = yield db_1.default.execute(`
    SELECT a.*, 
           u.id as u_id, u.name as u_name, u.email as u_email, u.profilePhoto as u_profilePhoto,
           s.id as s_id, s.name as s_name, s.email as s_email, s.specialty as s_specialty, s.profilePhoto as s_profilePhoto,
           srv.id as srv_id, srv.name as srv_name, srv.description as srv_description, srv.duration as srv_duration, srv.price as srv_price
    FROM Appointment a
    JOIN User u ON a.userId = u.id
    JOIN Specialist s ON a.specialistId = s.id
    JOIN Service srv ON a.serviceId = srv.id
    WHERE a.id = ?
  `, [id]);
    const row = rows[0];
    const { u_id, u_name, u_email, u_profilePhoto, s_id, s_name, s_email, s_specialty, s_profilePhoto, srv_id, srv_name, srv_description, srv_duration, srv_price } = row, appData = __rest(row, ["u_id", "u_name", "u_email", "u_profilePhoto", "s_id", "s_name", "s_email", "s_specialty", "s_profilePhoto", "srv_id", "srv_name", "srv_description", "srv_duration", "srv_price"]);
    return Object.assign(Object.assign({}, appData), { user: { id: u_id, name: u_name, email: u_email, profilePhoto: u_profilePhoto }, specialist: { id: s_id, name: s_name, email: s_email, specialty: s_specialty, profilePhoto: s_profilePhoto }, service: { id: srv_id, name: srv_name, description: srv_description, duration: srv_duration, price: srv_price } });
});
const getUserAppointments = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const [rows] = yield db_1.default.execute(`
    SELECT a.*, 
           s.id as s_id, s.name as s_name, s.email as s_email, s.specialty as s_specialty, s.profilePhoto as s_profilePhoto,
           srv.id as srv_id, srv.name as srv_name, srv.description as srv_description, srv.duration as srv_duration, srv.price as srv_price
    FROM Appointment a
    JOIN Specialist s ON a.specialistId = s.id
    JOIN Service srv ON a.serviceId = srv.id
    WHERE a.userId = ?
    ORDER BY a.date DESC
  `, [userId]);
    return rows.map((row) => {
        const { s_id, s_name, s_email, s_specialty, s_profilePhoto, srv_id, srv_name, srv_description, srv_duration, srv_price } = row, appData = __rest(row, ["s_id", "s_name", "s_email", "s_specialty", "s_profilePhoto", "srv_id", "srv_name", "srv_description", "srv_duration", "srv_price"]);
        return Object.assign(Object.assign({}, appData), { specialist: { id: s_id, name: s_name, email: s_email, specialty: s_specialty, profilePhoto: s_profilePhoto }, service: { id: srv_id, name: srv_name, description: srv_description, duration: srv_duration, price: srv_price } });
    });
});
const updateAppointmentStatus = (req) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const { status } = req.body;
    if (!Object.values(types_1.AppointmentStatus).includes(status)) {
        throw new Error("Invalid appointment status");
    }
    yield db_1.default.execute(`UPDATE Appointment SET status = ? WHERE id = ?`, [status, id]);
    const [rows] = yield db_1.default.execute('SELECT * FROM Appointment WHERE id = ?', [id]);
    return rows[0];
});
const getAllAppointment = () => __awaiter(void 0, void 0, void 0, function* () {
    const [rows] = yield db_1.default.execute(`
    SELECT a.*, 
           u.id as u_id, u.name as u_name, u.email as u_email, u.profilePhoto as u_profilePhoto,
           s.id as s_id, s.name as s_name, s.email as s_email, s.specialty as s_specialty, s.profilePhoto as s_profilePhoto,
           srv.id as srv_id, srv.name as srv_name, srv.description as srv_description, srv.duration as srv_duration, srv.price as srv_price
    FROM Appointment a
    JOIN User u ON a.userId = u.id
    JOIN Specialist s ON a.specialistId = s.id
    JOIN Service srv ON a.serviceId = srv.id
    ORDER BY a.date DESC
  `);
    return rows.map((row) => {
        const { u_id, u_name, u_email, u_profilePhoto, s_id, s_name, s_email, s_specialty, s_profilePhoto, srv_id, srv_name, srv_description, srv_duration, srv_price } = row, appData = __rest(row, ["u_id", "u_name", "u_email", "u_profilePhoto", "s_id", "s_name", "s_email", "s_specialty", "s_profilePhoto", "srv_id", "srv_name", "srv_description", "srv_duration", "srv_price"]);
        return Object.assign(Object.assign({}, appData), { user: { id: u_id, name: u_name, email: u_email, profilePhoto: u_profilePhoto }, specialist: { id: s_id, name: s_name, email: s_email, specialty: s_specialty, profilePhoto: s_profilePhoto }, service: { id: srv_id, name: srv_name, description: srv_description, duration: srv_duration, price: srv_price } });
    });
});
exports.appointmentService = {
    createAppointment,
    getUserAppointments,
    updateAppointmentStatus,
    getAllAppointment
};
