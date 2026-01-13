"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateSecurePassword = void 0;
const generateSecurePassword = (length = 10) => {
    // Character sets for different types of characters
    const lowerChars = 'abcdefghijklmnopqrstuvwxyz';
    const upperChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numbers = '0123456789';
    const specialChars = '!@#$%^&*_-+=';
    // Combine all character sets
    const allChars = lowerChars + upperChars + numbers + specialChars;
    // Ensure at least one of each character type
    let password = lowerChars[Math.floor(Math.random() * lowerChars.length)] +
        upperChars[Math.floor(Math.random() * upperChars.length)] +
        numbers[Math.floor(Math.random() * numbers.length)] +
        specialChars[Math.floor(Math.random() * specialChars.length)];
    // Fill the rest of the password with random characters
    for (let i = 4; i < length; i++) {
        password += allChars[Math.floor(Math.random() * allChars.length)];
    }
    // Shuffle the password characters
    return password
        .split('')
        .sort(() => Math.random() - 0.5)
        .join('');
};
exports.generateSecurePassword = generateSecurePassword;
