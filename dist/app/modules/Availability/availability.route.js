"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.availabilityRoutes = void 0;
const express_1 = __importDefault(require("express"));
const availability_controller_1 = require("./availability.controller");
const auth_1 = __importDefault(require("../../middleware/auth"));
const types_1 = require("../../../shared/types");
const router = express_1.default.Router();
// Only specialists (or admin) can create availability
router.post("/create-availability", (0, auth_1.default)(types_1.Role.SPECIALIST, types_1.Role.ADMIN, types_1.Role.SUPERADMIN), availability_controller_1.availabilityController.createAvailability);
// Public or authenticated users can view availability
router.get("/:specialistId", availability_controller_1.availabilityController.getAvailabilityBySpecialist);
exports.availabilityRoutes = router;
