"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const user_route_1 = require("../User/user.route");
const auth_route_1 = require("../Auth/auth.route");
const specialist_route_1 = require("../Specialist/specialist.route");
const service_route_1 = require("../Service/service.route");
const appointment_route_1 = require("../Appointment/appointment.route");
const availability_route_1 = require("../Availability/availability.route");
const router = express_1.default.Router();
const moduleRoutes = [
    {
        path: "/user",
        route: user_route_1.UserRoutes
    },
    {
        path: "/auth",
        route: auth_route_1.authRouter
    },
    {
        path: "/specialist",
        route: specialist_route_1.specialistRouter
    },
    {
        path: "/service",
        route: service_route_1.serviceRoutes
    },
    {
        path: "/appoinment",
        route: appointment_route_1.appointmentRoutes
    },
    {
        path: "/availability",
        route: availability_route_1.availabilityRoutes
    },
];
moduleRoutes.forEach(route => router.use(route.path, route.route));
exports.default = router;
