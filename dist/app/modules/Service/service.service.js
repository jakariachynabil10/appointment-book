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
exports.serviceServices = void 0;
const db_1 = __importDefault(require("../../../shared/db"));
const crypto_1 = __importDefault(require("crypto"));
/**
 * Create a new service
 * (Admin creates a service under a specific specialist)
 */
const createService = (req) => __awaiter(void 0, void 0, void 0, function* () {
    const { name, description, duration, price, specialistId } = req.body;
    if (!name || !duration || !specialistId) {
        throw new Error("Name, duration, and specialistId are required");
    }
    const [specRows] = yield db_1.default.execute('SELECT id FROM Specialist WHERE id = ?', [specialistId]);
    if (specRows.length === 0) {
        throw new Error("Invalid specialist ID");
    }
    const id = crypto_1.default.randomUUID();
    const dur = parseInt(duration);
    const p = price ? parseFloat(price) : null;
    yield db_1.default.execute('INSERT INTO Service (id, name, description, duration, price, specialistId, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, NOW(3), NOW(3))', [id, name, description || null, dur, p, specialistId]);
    const [newServiceRows] = yield db_1.default.execute(`
    SELECT s.*, sp.id as sp_id, sp.name as sp_name, sp.email as sp_email, sp.specialty as sp_specialty, sp.profilePhoto as sp_profilePhoto, sp.createdAt as sp_createdAt, sp.updatedAt as sp_updatedAt 
    FROM Service s 
    LEFT JOIN Specialist sp ON s.specialistId = sp.id 
    WHERE s.id = ?
  `, [id]);
    const raw = newServiceRows[0];
    const { sp_id, sp_name, sp_email, sp_specialty, sp_profilePhoto, sp_createdAt, sp_updatedAt } = raw, serviceData = __rest(raw, ["sp_id", "sp_name", "sp_email", "sp_specialty", "sp_profilePhoto", "sp_createdAt", "sp_updatedAt"]);
    return Object.assign(Object.assign({}, serviceData), { specialist: {
            id: sp_id, name: sp_name, email: sp_email, specialty: sp_specialty, profilePhoto: sp_profilePhoto, createdAt: sp_createdAt, updatedAt: sp_updatedAt
        } });
});
/**
 * Get all services (with specialist info)
 */
const getAllServices = () => __awaiter(void 0, void 0, void 0, function* () {
    const [rows] = yield db_1.default.execute(`
    SELECT s.*, sp.id as sp_id, sp.name as sp_name, sp.email as sp_email 
    FROM Service s 
    LEFT JOIN Specialist sp ON s.specialistId = sp.id 
    ORDER BY s.createdAt DESC
  `);
    return rows.map((r) => {
        const { sp_id, sp_name, sp_email } = r, serviceData = __rest(r, ["sp_id", "sp_name", "sp_email"]);
        return Object.assign(Object.assign({}, serviceData), { specialist: sp_id ? { id: sp_id, name: sp_name, email: sp_email } : null });
    });
});
const getServiceBySpecialistId = (specialistId) => __awaiter(void 0, void 0, void 0, function* () {
    if (!specialistId) {
        throw new Error("Specialist ID is required");
    }
    const [specRows] = yield db_1.default.execute('SELECT id FROM Specialist WHERE id = ?', [specialistId]);
    if (specRows.length === 0) {
        throw new Error("Specialist not found");
    }
    const [rows] = yield db_1.default.execute(`
    SELECT s.*, sp.id as sp_id, sp.name as sp_name, sp.email as sp_email 
    FROM Service s 
    LEFT JOIN Specialist sp ON s.specialistId = sp.id 
    WHERE s.specialistId = ?
    ORDER BY s.createdAt DESC
  `, [specialistId]);
    return rows.map((r) => {
        const { sp_id, sp_name, sp_email } = r, serviceData = __rest(r, ["sp_id", "sp_name", "sp_email"]);
        return Object.assign(Object.assign({}, serviceData), { specialist: sp_id ? { id: sp_id, name: sp_name, email: sp_email } : null });
    });
});
exports.serviceServices = {
    createService,
    getAllServices,
    getServiceBySpecialistId
};
