"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.serviceRoutes = void 0;
const express_1 = __importDefault(require("express"));
const service_controller_1 = require("./service.controller");
const auth_1 = __importDefault(require("../../middleware/auth"));
const types_1 = require("../../../shared/types");
const router = express_1.default.Router();
router.post("/create-service", (0, auth_1.default)(types_1.Role.SPECIALIST, types_1.Role.SUPERADMIN), service_controller_1.serviceController.createService);
router.get("/", service_controller_1.serviceController.getAllServices);
router.get("/:specialistId", (0, auth_1.default)(), service_controller_1.serviceController.getServiceBySpecialistId);
exports.serviceRoutes = router;
