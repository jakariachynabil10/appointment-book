"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const promise_1 = __importDefault(require("mysql2/promise"));
const config_1 = __importDefault(require("../config"));
const db = promise_1.default.createPool({
    uri: config_1.default.database_url,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
});
exports.default = db;
