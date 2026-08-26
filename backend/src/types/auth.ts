import { Request } from "express";

export type AuthUser = {
    id: string;
    fullName: string;
    phone: string;
    preferredLanguage: string;
    username?: string;
    role: "user" | "admin";
};

export type AuthRequest = Request & {
    user?: AuthUser;
};
