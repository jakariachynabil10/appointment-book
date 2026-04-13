"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.specialistRouter = void 0;
const express_1 = __importDefault(require("express"));
const fileUploder_1 = require("../../../helpers/fileUploder");
const specialist_controller_1 = require("./specialist.controller");
const auth_1 = __importDefault(require("../../middleware/auth"));
const types_1 = require("../../../shared/types");
const router = express_1.default.Router();
router.post("/create-specialist", (0, auth_1.default)(types_1.Role.ADMIN, types_1.Role.SUPERADMIN), fileUploder_1.fileUploader.upload.single("file"), (req, res, next) => {
    req.body = JSON.parse(req.body.data);
    return specialist_controller_1.specialistController.createSpecialistController(req, res, next);
});
router.get("/", specialist_controller_1.specialistController.getAllSpecialist);
router.get("/:id", (0, auth_1.default)(types_1.Role.SPECIALIST), specialist_controller_1.specialistController.getAppointmentBySpecialistID);
exports.specialistRouter = router;
