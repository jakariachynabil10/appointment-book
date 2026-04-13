"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserRoutes = void 0;
const express_1 = __importDefault(require("express"));
const user_controller_1 = require("./user.controller");
const fileUploder_1 = require("../../../helpers/fileUploder");
const auth_1 = __importDefault(require("../../middleware/auth"));
const types_1 = require("../../../shared/types");
const router = express_1.default.Router();
router.post("/create-admin", (0, auth_1.default)(types_1.Role.SUPERADMIN), fileUploder_1.fileUploader.upload.single("file"), (req, res, next) => {
    req.body = JSON.parse(req.body.data);
    return user_controller_1.userController.createAdminController(req, res, next);
});
router.post("/create-user", fileUploder_1.fileUploader.upload.single("file"), (req, res, next) => {
    req.body = JSON.parse(req.body.data);
    return user_controller_1.userController.createUserController(req, res, next);
});
router.get("/me", (0, auth_1.default)(types_1.Role.SUPERADMIN, types_1.Role.ADMIN, types_1.Role.SPECIALIST, types_1.Role.USER), user_controller_1.userController.getMyProfile);
router.get("/", user_controller_1.userController.getAllFromDB);
router.delete("/:id", (0, auth_1.default)(types_1.Role.ADMIN, types_1.Role.SUPERADMIN), user_controller_1.userController.deleteUserById);
exports.UserRoutes = router;
