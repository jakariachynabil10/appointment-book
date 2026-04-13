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
exports.specialistController = void 0;
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const specialist_service_1 = require("./specialist.service");
/**
 * Create Specialist Controller
 */
const createSpecialistController = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield specialist_service_1.specialistService.createSpecialist(req);
    (0, sendResponse_1.default)(res, {
        statusCode: 201,
        success: true,
        message: "Specialist created successfully",
        data: result,
    });
}));
/**
 * Get All Specialists
 */
const getAllSpecialist = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield specialist_service_1.specialistService.getAllSpecialist();
    (0, sendResponse_1.default)(res, {
        statusCode: 200,
        success: true,
        message: "Specialists fetched successfully",
        data: result,
    });
}));
/**
 * Get Appointments by Specialist ID
 */
const getAppointmentBySpecialistID = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params; // specialist ID from route
    const result = yield specialist_service_1.specialistService.getAppointmentBySpecialistID(id);
    (0, sendResponse_1.default)(res, {
        statusCode: 200,
        success: true,
        message: "Appointments fetched successfully for the specialist",
        data: result,
    });
}));
exports.specialistController = {
    createSpecialistController,
    getAllSpecialist,
    getAppointmentBySpecialistID,
};
