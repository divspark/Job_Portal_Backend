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
exports.generateUniqueRecruiterId = void 0;
const Recruiter_1 = __importDefault(require("../../Model/Recruiter"));
const generateUniqueRecruiterId = (firstName_1, lastName_1, ...args_1) => __awaiter(void 0, [firstName_1, lastName_1, ...args_1], void 0, function* (firstName, lastName, length = 6) {
    const firstInitial = firstName.charAt(0).toUpperCase();
    const lastInitial = lastName.charAt(0).toUpperCase();
    const characters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
    let recruiterId;
    let isUnique = false;
    do {
        // Generate random part
        let randomStr = '';
        for (let i = 0; i < length; i++) {
            const randomIndex = Math.floor(Math.random() * characters.length);
            randomStr += characters[randomIndex];
        }
        // Combine with prefix and initials
        recruiterId = `REC${firstInitial}${lastInitial}${randomStr}`;
        // Check if the generated ID already exists in the database
        const existingRecruiter = yield Recruiter_1.default.findOne({ recruiterId }).lean();
        isUnique = !existingRecruiter; // Unique if no recruiter exists with this ID
    } while (!isUnique);
    return recruiterId;
});
exports.generateUniqueRecruiterId = generateUniqueRecruiterId;
