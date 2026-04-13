import express, { NextFunction, Request, Response } from "express"
import { fileUploader } from "../../../helpers/fileUploder";
import { specialistController } from "./specialist.controller";
import auth from "../../middleware/auth";
import { Role } from "../../../shared/types";

const router = express.Router()

router.post(
  "/create-specialist",
  auth(Role.ADMIN, Role.SUPERADMIN),
  fileUploader.upload.single("file"),
  (req: Request, res: Response, next: NextFunction) => {
    req.body = JSON.parse(req.body.data);
    return specialistController.createSpecialistController(req, res, next);
  }
);

router.get("/",specialistController.getAllSpecialist)

router.get("/:id", auth(Role.SPECIALIST), specialistController.getAppointmentBySpecialistID)



export const specialistRouter = router
