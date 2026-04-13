    import express from "express";
    import { serviceController } from "./service.controller";
    import auth from "../../middleware/auth";
    import { Role } from "../../../shared/types";

    const router = express.Router();

    router.post("/create-service",auth(Role.SPECIALIST, Role.SUPERADMIN), serviceController.createService);
    router.get("/", serviceController.getAllServices);
    router.get("/:specialistId", auth(), serviceController.getServiceBySpecialistId);

    export const serviceRoutes = router;
    