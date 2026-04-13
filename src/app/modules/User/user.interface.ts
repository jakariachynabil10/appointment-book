import { Role } from "../../../shared/types";

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  profilePhoto?: any; // multer file
}


export type IAuthUser = {
    email: string;
    role: Role
} | null;