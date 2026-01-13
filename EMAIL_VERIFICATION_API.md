# Email Verification OTP APIs

Two public endpoints are available for initiating email verification and validating OTPs. They live under the base path `/api/v1`.

> **Prerequisites**
>
> - Ensure AWS SES credentials are configured and the sender mailbox is verified.
> - Required environment variables:
>   - `AWS_SES_REGION` or `AWS_REGION`
>   - `AWS_SES_ACCESS_KEY_ID` / `AWS_ACCESS_KEY_ID`
>   - `AWS_SES_SECRET_ACCESS_KEY` / `AWS_SECRET_ACCESS_KEY`
>   - `AWS_SES_FROM_ADDRESS` or `EMAIL_FROM_ADDRESS`
>   - Optional policy overrides:
>     - `EMAIL_OTP_LENGTH` (default `6`)
>     - `EMAIL_OTP_EXPIRY_MINUTES` (default `10`)
>     - `EMAIL_OTP_MAX_ATTEMPTS` (default `5`)
>     - `EMAIL_OTP_RESEND_COOLDOWN_SECONDS` (default `60`)
>     - `EMAIL_OTP_MAX_RESENDS` (default `5`)

---

## 1. Trigger Email OTP

**Endpoint**

```
POST /api/v1/auth/email/send-otp
```

**Description**

Sends a numeric OTP to the supplied email address using AWS SES. The OTP is scoped by an optional `context` (defaults to `"default"`). Resend attempts are rate-limited according to the cooldown and max-resend settings.

**Request Body**

| Field   | Type   | Required | Notes                                      |
|---------|--------|----------|--------------------------------------------|
| email   | string | Yes      | Email address to verify                    |
| context | string | No       | Logical scope for the OTP (e.g. `"signup"`) |

**Success Response (200)**

```json
{
  "status": true,
  "message": "OTP sent successfully",
  "data": {
    "email": "user@example.com",
    "context": "signup",
    "expiresAt": "2025-11-08T09:15:30.000Z",
    "expiresInSeconds": 600,
    "resendAvailableInSeconds": 60,
    "remainingResendAttempts": 4
  }
}
```

- `remainingResendAttempts` is omitted when unlimited resends are allowed.

**Possible Error Responses**

| Status | Message                                                                                           |
|--------|---------------------------------------------------------------------------------------------------|
| 400    | Validation failure (e.g., malformed email)                                                        |
| 403    | Resend cooldown active or max resend limit reached                                                |
| 500    | SES or internal failure (see `message` for more detail)                                           |

**Sample cURL**

```bash
curl -X POST "https://{host}/api/v1/auth/email/send-otp" \
  -H "Content-Type: application/json" \
  -d '{
        "email": "user@example.com",
        "context": "signup"
      }'
```

---

## 2. Validate Email OTP

**Endpoint**

```
POST /api/v1/auth/email/verify-otp
```

**Description**

Validates the OTP previously sent to an email. Enforces expiry and attempt limits. Verification records are marked as `verified` on success.

**Request Body**

| Field   | Type   | Required | Notes                                      |
|---------|--------|----------|--------------------------------------------|
| email   | string | Yes      | Email entered during OTP request           |
| otp     | string | Yes      | OTP received via email                     |
| context | string | No       | Must match the context used for send-otp   |

**Success Response (200)**

```json
{
  "status": true,
  "message": "Email verified successfully",
  "data": {
    "email": "user@example.com",
    "context": "signup",
    "verified": true,
    "verifiedAt": "2025-11-08T09:08:55.000Z"
  }
}
```

If the email/context combination is already verified, the response still returns `status: true` with the original `verifiedAt`.

**Possible Error Responses**

| Status | Message                                                                            | Notes                                                 |
|--------|------------------------------------------------------------------------------------|-------------------------------------------------------|
| 400    | `Invalid OTP. Please try again.`                                                   | Includes `remainingAttempts` in `data` when relevant. |
| 403    | `OTP has expired. Please request a new code.`                                      | Expired codes are deleted automatically.              |
| 403    | `Maximum OTP verification attempts exceeded. Please request a new code.`           | Must trigger a new send afterwards.                   |
| 404    | `OTP not found or has expired. Please request a new code.`                         | No active OTP found for the email/context.            |

**Sample cURL**

```bash
curl -X POST "https://{host}/api/v1/auth/email/verify-otp" \
  -H "Content-Type: application/json" \
  -d '{
        "email": "user@example.com",
        "otp": "123456",
        "context": "signup"
      }'
```

---

## Integration Notes

- **Context Usage**: Provide a custom context to separate OTP flows (e.g., `"signup"`, `"reset-password"`). Omitting it falls back to `"default"`.
- **Cleanup**: Verification documents are automatically removed by MongoDB TTL after `expiresAt`.
- **Attempts & Resends**: Both limits are configurable via env vars. Track the response metadata to inform the client about cooldown and remaining attempts.
- **Security**: Always collect OTP input via secure channels (HTTPS). Avoid exposing the OTP in logs.
- **Next Steps**: Once verified, downstream flows should mark the corresponding user/email as trusted and optionally delete the verification record if no longer needed.

