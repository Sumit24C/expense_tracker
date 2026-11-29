export const accessTokenExpire = Number(
    process.env.ACCESS_TOKEN_EXPIRY
);

export const refreshTokenExpiry = Number(
    process.env.REFRESH_TOKEN_EXPIRY
);

export const accessTokenSecret = Number(
    process.env.ACCESS_TOKEN_SECRET
);

export const refreshTokenSecret = process.env.REFRESH_TOKEN_SECRET;

export const clientID = process.env.GOOGLE_CLIENT_ID;

export const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

export const COOKIE_OPTIONS = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: (process.env.NODE_ENV === "production" ? "none" : "lax")
};

export const BACKEND_URI = process.env.BACKEND_URL || "http://localhost:8000";

export const DB_CONFIG = {
    name: "tracker",
    uri: process.env.MONGODB_URI,
};