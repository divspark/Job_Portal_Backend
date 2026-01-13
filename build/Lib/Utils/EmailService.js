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
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendEmail = exports.EmailServiceError = void 0;
const dotenv_1 = require("dotenv");
const client_ses_1 = require("@aws-sdk/client-ses");
(0, dotenv_1.configDotenv)();
class EmailServiceError extends Error {
    constructor(message) {
        super(message);
        this.name = 'EmailServiceError';
    }
}
exports.EmailServiceError = EmailServiceError;
const region = process.env.AWS_SES_REGION || process.env.AWS_REGION;
const accessKeyId = process.env.AWS_SES_ACCESS_KEY_ID || process.env.AWS_ACCESS_KEY_ID;
const secretAccessKey = process.env.AWS_SES_SECRET_ACCESS_KEY || process.env.AWS_SECRET_ACCESS_KEY;
const sourceEmail = process.env.AWS_SES_FROM_ADDRESS || process.env.EMAIL_FROM_ADDRESS;
const sesClient = new client_ses_1.SESClient({
    region,
    credentials: accessKeyId && secretAccessKey
        ? { accessKeyId, secretAccessKey }
        : undefined
});
const sendEmail = (_a) => __awaiter(void 0, [_a], void 0, function* ({ to, subject, htmlBody, textBody, replyTo }) {
    var _b;
    if (!sourceEmail) {
        throw new EmailServiceError('SES source email is not configured. Set AWS_SES_FROM_ADDRESS or EMAIL_FROM_ADDRESS.');
    }
    const params = Object.assign({ Destination: {
            ToAddresses: [to]
        }, Message: {
            Subject: {
                Data: subject,
                Charset: 'UTF-8'
            },
            Body: Object.assign({ Html: {
                    Data: htmlBody,
                    Charset: 'UTF-8'
                } }, (textBody
                ? {
                    Text: {
                        Data: textBody,
                        Charset: 'UTF-8'
                    }
                }
                : {}))
        }, Source: sourceEmail }, (replyTo && replyTo.length ? { ReplyToAddresses: replyTo } : {}));
    try {
        yield sesClient.send(new client_ses_1.SendEmailCommand(params));
    }
    catch (error) {
        if (error instanceof client_ses_1.SESServiceException) {
            throw new EmailServiceError(`SES error (${error.name}): ${(_b = error.message) !== null && _b !== void 0 ? _b : 'Unknown error'}`);
        }
        if (error instanceof Error) {
            throw new EmailServiceError(error.message);
        }
        throw new EmailServiceError('Unknown error while sending email');
    }
});
exports.sendEmail = sendEmail;
