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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.availabilityService = void 0;
const db_1 = __importDefault(require("../../../shared/db"));
const crypto_1 = __importDefault(require("crypto"));
/**
 * Create availability for a specialist (with conflict prevention)
 */
const createAvailability = (req) => __awaiter(void 0, void 0, void 0, function* () {
    const { specialistId, dayOfWeek, startTime, endTime } = req.body;
    if (!specialistId || dayOfWeek === undefined || !startTime || !endTime) {
        throw new Error("specialistId, dayOfWeek, startTime, and endTime are required");
    }
    const start = new Date(startTime);
    const end = new Date(endTime);
    if (start >= end) {
        throw new Error("Start time must be before end time");
    }
    // 🔍 Check for overlapping availability
    const [conflictRows] = yield db_1.default.execute(`
    SELECT id FROM Availability 
    WHERE specialistId = ? 
      AND dayOfWeek = ? 
      AND startTime < ? 
      AND endTime > ?
  `, [specialistId, parseInt(dayOfWeek), end, start]);
    if (conflictRows.length > 0) {
        throw new Error("Availability conflict: Time slot overlaps with an existing one");
    }
    const id = crypto_1.default.randomUUID();
    // ✅ Create new availability
    yield db_1.default.execute(`
    INSERT INTO Availability (id, specialistId, dayOfWeek, startTime, endTime, createdAt, updatedAt) 
    VALUES (?, ?, ?, ?, ?, NOW(3), NOW(3))
  `, [id, specialistId, parseInt(dayOfWeek), start, end]);
    const [newAvailRows] = yield db_1.default.execute('SELECT * FROM Availability WHERE id = ?', [id]);
    return newAvailRows[0];
});
/**
 * Get availability by specialistId
 */
const getAvailabilityBySpecialist = (specialistId) => __awaiter(void 0, void 0, void 0, function* () {
    const [rows] = yield db_1.default.execute(`
    SELECT * FROM Availability WHERE specialistId = ? ORDER BY dayOfWeek ASC
  `, [specialistId]);
    return rows;
});
exports.availabilityService = {
    createAvailability,
    getAvailabilityBySpecialist,
};
