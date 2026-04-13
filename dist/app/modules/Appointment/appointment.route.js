"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.appointmentRoutes = void 0;
const express_1 = __importDefault(require("express"));
const appointment_controller_1 = require("./appointment.controller");
const auth_1 = __importDefault(require("../../middleware/auth"));
const types_1 = require("../../../shared/types");
const router = express_1.default.Router();
// ✅ Create Appointment (User only)
router.post("/create-appointment", (0, auth_1.default)(), appointment_controller_1.appointmentController.createAppointment);
// ✅ Get all appointments for a specific user
router.get("/:id", (0, auth_1.default)(), appointment_controller_1.appointmentController.getUserAppointments);
// ✅ Update appointment status (Admin/Specialist only)
router.patch("/:id", (0, auth_1.default)(), appointment_controller_1.appointmentController.updateAppointmentStatus);
router.get("/", (0, auth_1.default)(types_1.Role.ADMIN, types_1.Role.SUPERADMIN), appointment_controller_1.appointmentController.getAllAppointment);
exports.appointmentRoutes = router;
