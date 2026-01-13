# Recruiter JobSeeker List API - Enhanced with Pagination and Filtering

## Overview
The `/api/v1/recruiter/jobseeker` API has been enhanced with comprehensive pagination and filtering capabilities to help recruiters efficiently browse and find job seekers based on various criteria.

## Base URL
```
http://localhost:8006/api/v1/recruiter/jobseeker
```

## Authentication
- **Method**: Bearer Token
- **Header**: `Authorization: Bearer <token>`
- **Required**: Yes (Recruiter or Admin token)

## API Endpoint
```
GET /api/v1/recruiter/jobseeker
```

## Query Parameters

### Pagination Parameters
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `page` | number | 1 | Page number (starts from 1) |
| `limit` | number | 20 | Number of records per page (max: 100) |

### Filtering Parameters
| Parameter | Type | Options | Description |
|-----------|------|---------|-------------|
| `status` | string | `active`, `inactive`, `blocked`, `pending` | Filter by job seeker status |
| `search` | string | - | Search across name, email, about, skills, role, industry, expertise |
| `isVerified` | boolean | `true`, `false` | Filter by verification status |
| `gender` | string | `male`, `female`, `other` | Filter by gender |
| `currentWorkingStatus` | string | `working`, `not-working`, `serving-notice-period` | Filter by current work status |
| `signupStage` | number | 1-5 | Filter by current signup stage |
| `experienceRange` | string | `0-1`, `1-3`, `3-5`, `5+` | Filter by experience range (years) |
| `salaryRange` | string | `0-50000`, `50000-100000`, `100000+` | Filter by expected salary range |
| `location` | string | - | Filter by city (current, permanent, or preferred location) |
| `skills` | string | - | Comma-separated skills (e.g., "JavaScript,React,Node.js") |

### Sorting Parameters
| Parameter | Type | Options | Description |
|-----------|------|---------|-------------|
| `sortBy` | string | `createdAt`, `updatedAt`, `name`, `signupProgress`, `totalExperience`, `expectedSalary` | Field to sort by |
| `sortOrder` | string | `asc`, `desc` | Sort order (default: desc) |

## Example Requests

### 1. Basic Pagination
```bash
curl -X GET "http://localhost:8006/api/v1/recruiter/jobseeker?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 2. Search by Name or Skills
```bash
curl -X GET "http://localhost:8006/api/v1/recruiter/jobseeker?search=test&page=1&limit=20" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 3. Filter by Status and Verification
```bash
curl -X GET "http://localhost:8006/api/v1/recruiter/jobseeker?status=active&isVerified=true&page=1" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 4. Filter by Experience and Salary Range
```bash
curl -X GET "http://localhost:8006/api/v1/recruiter/jobseeker?experienceRange=3-5&salaryRange=50000-100000&page=1" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 5. Filter by Location and Skills
```bash
curl -X GET "http://localhost:8006/api/v1/recruiter/jobseeker?location=Mumbai&skills=React,Node.js&page=1" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 6. Sort by Experience (Descending)
```bash
curl -X GET "http://localhost:8006/api/v1/recruiter/jobseeker?sortBy=totalExperience&sortOrder=desc&page=1" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 7. Complex Filtering Example
```bash
curl -X GET "http://localhost:8006/api/v1/recruiter/jobseeker?status=active&isVerified=true&gender=male&currentWorkingStatus=working&experienceRange=2-5&salaryRange=50000-80000&location=Bangalore&skills=JavaScript,Python&sortBy=totalExperience&sortOrder=desc&page=1&limit=15" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Response Format

### Success Response (200 OK)
```json
{
  "status": true,
  "data": {
    "jobSeekers": [
      {
        "_id": "60f7b3b3b3b3b3b3b3b3b3b3",
        "name": "John Doe",
        "email": "john.doe@example.com",
        "profilePicture": "https://example.com/profile.jpg",
        "phone": {
          "number": "9876543210",
          "countryCode": "+91"
        },
        "about": "Experienced software developer with 5 years of experience...",
        "skills": ["JavaScript", "React", "Node.js", "Python"],
        "experienceDetails": [
          {
            "companyName": "Tech Corp",
            "employmentType": "full-time",
            "startDate": "2020-01-01",
            "endDate": "2023-12-31",
            "currentlyWorking": false
          }
        ],
        "education": [
          {
            "degree": "Bachelor of Technology",
            "institution": "University of Technology",
            "studyType": "full-time",
            "startDate": "2016-07-01",
            "endDate": "2020-06-30"
          }
        ],
        "certifications": [
          {
            "name": "AWS Certified Developer",
            "organization": "Amazon Web Services",
            "issueDate": "2023-01-15",
            "expiryDate": "2026-01-15"
          }
        ],
        "signupProgress": 100,
        "completedStages": [1, 2, 3, 4, 5],
        "currentStage": 5,
        "status": "active",
        "isVerified": true,
        "totalExperience": 5,
        "expectedSalary": 75000,
        "currentSalary": 65000,
        "gender": "male",
        "currentWorkingStatus": "working",
        "preferredLocation": "Bangalore",
        "createdAt": "2023-07-20T10:30:00.000Z",
        "updatedAt": "2023-12-15T14:45:00.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalJobSeekers": 87,
      "hasNextPage": true,
      "hasPrevPage": false,
      "limit": 20
    },
    "filters": {
      "status": "active",
      "search": "JavaScript",
      "sortBy": "totalExperience",
      "sortOrder": "desc",
      "experienceRange": "3-5",
      "salaryRange": "50000-100000",
      "location": "Mumbai",
      "skills": "React,Node.js"
    }
  },
  "message": "Job seekers retrieved successfully"
}
```

### Error Responses

#### 401 Unauthorized
```json
{
  "status": false,
  "message": "Unauthorized access"
}
```

#### 400 Bad Request
```json
{
  "status": false,
  "message": "Invalid query parameters"
}
```

#### 500 Internal Server Error
```json
{
  "status": false,
  "message": "Internal server error"
}
```

## Features

### 🔍 **Advanced Search**
- Search across multiple fields: name, email, about, skills, role, industry, expertise
- Case-insensitive search with regex matching
- Partial string matching

### 📊 **Comprehensive Filtering**
- **Status Filtering**: Filter by active, inactive, blocked, or pending job seekers
- **Verification Filtering**: Filter by verified/unverified profiles
- **Demographic Filtering**: Filter by gender
- **Work Status Filtering**: Filter by current working status
- **Experience Filtering**: Filter by experience ranges (0-1, 1-3, 3-5, 5+ years)
- **Salary Filtering**: Filter by expected salary ranges
- **Location Filtering**: Search across current, permanent, and preferred locations
- **Skills Filtering**: Filter by specific skills (supports multiple skills)

### 📄 **Pagination**
- Configurable page size (default: 20, max: 100)
- Page-based navigation
- Total count and page information
- Previous/Next page indicators

### 🔄 **Sorting**
- Sort by creation date, update date, name, signup progress, experience, or salary
- Ascending or descending order
- Default sorting by creation date (newest first)

### 📈 **Progress Tracking**
- Filter by signup stage (1-5)
- View completion progress percentage
- Track which stages are completed

## Use Cases

### 1. **Finding Candidates for a Specific Role**
```bash
# Find experienced developers in Mumbai
GET /api/v1/recruiter/jobseeker?search=developer&location=Mumbai&experienceRange=3-5&sortBy=totalExperience&sortOrder=desc
```

### 2. **Recruiting for Senior Positions**
```bash
# Find senior developers with high salary expectations
GET /api/v1/recruiter/jobseeker?experienceRange=5+&salaryRange=100000+&currentWorkingStatus=working&isVerified=true
```

### 3. **Fresh Graduate Recruitment**
```bash
# Find fresh graduates ready to start
GET /api/v1/recruiter/jobseeker?experienceRange=0-1&currentWorkingStatus=not-working&status=active
```

### 4. **Location-Based Recruitment**
```bash
# Find candidates in specific cities
GET /api/v1/recruiter/jobseeker?location=Bangalore&status=active&sortBy=createdAt&sortOrder=desc
```

### 5. **Skill-Specific Search**
```bash
# Find candidates with specific technology stack
GET /api/v1/recruiter/jobseeker?search=React&experienceRange=2-4&isVerified=true
```

## Performance Considerations

- **Default Limit**: 20 records per page to ensure fast response times
- **Maximum Limit**: 100 records per page to prevent performance issues
- **Indexing**: Database indexes on commonly filtered fields for optimal performance
- **Caching**: Consider implementing caching for frequently accessed data

## Migration Notes

### Changes from Previous Version
1. **Response Structure**: The response now includes pagination and filters metadata
2. **Field Names**: Uses `name` instead of `firstName`/`lastName`
3. **Experience Field**: Uses `totalExperience` instead of `experience`
4. **Enhanced Data**: Includes additional fields like `signupProgress`, `currentStage`, etc.

### Backward Compatibility
- Basic functionality without query parameters remains the same
- Existing integrations will continue to work
- New fields are additive and don't break existing code

## Testing Examples

### PowerShell Testing Script
```powershell
# Basic test
$token = "YOUR_TOKEN_HERE"
$headers = @{Authorization="Bearer $token"}

# Test pagination
$response = Invoke-RestMethod -Uri "http://localhost:8006/api/v1/recruiter/jobseeker?page=1&limit=5" -Method GET -Headers $headers
Write-Host "Found $($response.data.jobSeekers.Count) job seekers out of $($response.data.pagination.totalJobSeekers) total"

# Test filtering
$response = Invoke-RestMethod -Uri "http://localhost:8006/api/v1/recruiter/jobseeker?status=active&isVerified=true" -Method GET -Headers $headers
Write-Host "Active verified job seekers: $($response.data.jobSeekers.Count)"

# Test search
$response = Invoke-RestMethod -Uri "http://localhost:8006/api/v1/recruiter/jobseeker?search=test&sortBy=totalExperience&sortOrder=desc" -Method GET -Headers $headers
Write-Host "Test results found: $($response.data.jobSeekers.Count)"
```

## Support

For any issues or questions regarding this API, please contact the development team or refer to the main API documentation.

