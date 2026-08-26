import { Request } from "express";

export type AuthUser = {
    id: string;
    fullName: string;
    phone: string;
    preferredLanguage: string;
};

export type AuthRequest = Request & {
    user?: AuthUser;
};
