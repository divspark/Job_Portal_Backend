import { configDotenv } from 'dotenv';
import {
    SESClient,
    SendEmailCommand,
    SendEmailCommandInput,
    SESServiceException
} from '@aws-sdk/client-ses';

configDotenv();

export class EmailServiceError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'EmailServiceError';
    }
}

const region = process.env.AWS_SES_REGION || process.env.AWS_REGION;
const accessKeyId = process.env.AWS_SES_ACCESS_KEY_ID || process.env.AWS_ACCESS_KEY_ID;
const secretAccessKey = process.env.AWS_SES_SECRET_ACCESS_KEY || process.env.AWS_SECRET_ACCESS_KEY;
const sourceEmail = process.env.AWS_SES_FROM_ADDRESS || process.env.EMAIL_FROM_ADDRESS;

const sesClient = new SESClient({
    region,
    credentials:
        accessKeyId && secretAccessKey
            ? { accessKeyId, secretAccessKey }
            : undefined
});

export interface SendEmailPayload {
    to: string;
    subject: string;
    htmlBody: string;
    textBody?: string;
    replyTo?: string[];
}

export const sendEmail = async ({
    to,
    subject,
    htmlBody,
    textBody,
    replyTo
}: SendEmailPayload): Promise<void> => {
    if (!sourceEmail) {
        throw new EmailServiceError(
            'SES source email is not configured. Set AWS_SES_FROM_ADDRESS or EMAIL_FROM_ADDRESS.'
        );
    }

    const params: SendEmailCommandInput = {
        Destination: {
            ToAddresses: [to]
        },
        Message: {
            Subject: {
                Data: subject,
                Charset: 'UTF-8'
            },
            Body: {
                Html: {
                    Data: htmlBody,
                    Charset: 'UTF-8'
                },
                ...(textBody
                    ? {
                          Text: {
                              Data: textBody,
                              Charset: 'UTF-8'
                          }
                      }
                    : {})
            }
        },
        Source: sourceEmail,
        ...(replyTo && replyTo.length ? { ReplyToAddresses: replyTo } : {})
    };

    try {
        await sesClient.send(new SendEmailCommand(params));
    } catch (error) {
        if (error instanceof SESServiceException) {
            throw new EmailServiceError(
                `SES error (${error.name}): ${error.message ?? 'Unknown error'}`
            );
        }
        if (error instanceof Error) {
            throw new EmailServiceError(error.message);
        }
        throw new EmailServiceError('Unknown error while sending email');
    }
};

