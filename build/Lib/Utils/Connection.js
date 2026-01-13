"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDB = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const connectDB = () => {
    const mongoUrl = process.env.MONGO_URL || 'mongodb://localhost:27017/job-portal';
    console.log(`Attempting to connect to MongoDB: ${mongoUrl}`);
    mongoose_1.default.connect(mongoUrl)
        .then(() => {
        console.log("✅ MongoDB connected successfully");
    })
        .catch((error) => {
        console.error("❌ MongoDB connection error:", error.message);
        console.log("⚠️  Server will continue without database connection for testing purposes");
        console.log("💡 To fix: Install MongoDB locally or set MONGO_URL to a cloud database");
    });
};
exports.connectDB = connectDB;
