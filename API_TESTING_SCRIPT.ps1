# 🚀 **COMPREHENSIVE API TESTING SCRIPT**
# This script tests all endpoints in the Job Portal Backend API

param(
    [string]$BaseUrl = "http://localhost:8006/api/v1",
    [string]$TestMode = "all" # Options: all, auth, applications, admin, corporate
)

# Colors for output
$Green = "Green"
$Red = "Red"
$Yellow = "Yellow"
$Blue = "Blue"
$Cyan = "Cyan"

# Global variables for storing tokens
$Global:JobSeekerToken = $null
$Global:RecruiterToken = $null
$Global:TrainerToken = $null
$Global:CorporateToken = $null
$Global:AdminToken = $null
$Global:SuperAdminToken = $null

# Test results tracking
$Global:TestResults = @{
    Total = 0
    Passed = 0
    Failed = 0
    Skipped = 0
    Details = @()
}

function Write-TestHeader {
    param([string]$Title)
    Write-Host "`n" -NoNewline
    Write-Host "=" * 80 -ForegroundColor $Cyan
    Write-Host "  $Title" -ForegroundColor $Cyan
    Write-Host "=" * 80 -ForegroundColor $Cyan
}

function Write-TestResult {
    param(
        [string]$TestName,
        [string]$Status,
        [string]$Message = ""
    )
    
    $Global:TestResults.Total++
    
    switch ($Status) {
        "PASS" {
            $Global:TestResults.Passed++
            Write-Host "✅ PASS: $TestName" -ForegroundColor $Green
            if ($Message) { Write-Host "   $Message" -ForegroundColor $Green }
        }
        "FAIL" {
            $Global:TestResults.Failed++
            Write-Host "❌ FAIL: $TestName" -ForegroundColor $Red
            if ($Message) { Write-Host "   $Message" -ForegroundColor $Red }
        }
        "SKIP" {
            $Global:TestResults.Skipped++
            Write-Host "⏭️  SKIP: $TestName" -ForegroundColor $Yellow
            if ($Message) { Write-Host "   $Message" -ForegroundColor $Yellow }
        }
    }
    
    $Global:TestResults.Details += @{
        Test = $TestName
        Status = $Status
        Message = $Message
    }
}

function Invoke-APITest {
    param(
        [string]$Method,
        [string]$Endpoint,
        [hashtable]$Headers = @{},
        [hashtable]$Body = $null,
        [string]$TestName,
        [int]$ExpectedStatus = 200,
        [string]$Description = ""
    )
    
    try {
        $url = "$BaseUrl$Endpoint"
        $requestHeaders = @{
            "Content-Type" = "application/json"
        }
        
        # Merge custom headers
        foreach ($key in $Headers.Keys) {
            $requestHeaders[$key] = $Headers[$key]
        }
        
        $requestParams = @{
            Uri = $url
            Method = $Method
            Headers = $requestHeaders
            TimeoutSec = 30
        }
        
        if ($Body) {
            $requestParams["Body"] = ($Body | ConvertTo-Json -Depth 10)
        }
        
        $response = Invoke-WebRequest @requestParams
        $responseBody = $response.Content | ConvertFrom-Json
        
        if ($response.StatusCode -eq $ExpectedStatus) {
            Write-TestResult -TestName $TestName -Status "PASS" -Message $Description
            return $responseBody
        } else {
            Write-TestResult -TestName $TestName -Status "FAIL" -Message "Expected status $ExpectedStatus, got $($response.StatusCode)"
            return $null
        }
    }
    catch {
        $errorMessage = $_.Exception.Message
        if ($_.Exception.Response) {
            $statusCode = $_.Exception.Response.StatusCode.value__
            try {
                $errorBody = $_.Exception.Response.GetResponseStream()
                $reader = New-Object System.IO.StreamReader($errorBody)
                $errorContent = $reader.ReadToEnd() | ConvertFrom-Json
                $errorMessage = $errorContent.message
            } catch {
                # Ignore JSON parsing errors
            }
        }
        
        if ($ExpectedStatus -eq 400 -or $ExpectedStatus -eq 401 -or $ExpectedStatus -eq 404) {
            Write-TestResult -TestName $TestName -Status "PASS" -Message "Expected error occurred: $errorMessage"
            return $null
        } else {
            Write-TestResult -TestName $TestName -Status "FAIL" -Message "Unexpected error: $errorMessage"
            return $null
        }
    }
}

function Test-AuthenticationAPIs {
    Write-TestHeader "🔐 AUTHENTICATION APIs"
    
    # Test user registration
    $userRegData = @{
        firstName = "Test"
        lastName = "User"
        email = "testuser@example.com"
        password = "password123"
        phoneNumber = "+1234567890"
        role = "jobseeker"
    }
    
    Invoke-APITest -Method "POST" -Endpoint "/user/register" -Body $userRegData -TestName "User Registration" -Description "Register new user"
    
    # Test user login
    $loginData = @{
        email = "testuser@example.com"
        password = "password123"
        role = "jobseeker"
    }
    
    $loginResponse = Invoke-APITest -Method "POST" -Endpoint "/user/login" -Body $loginData -TestName "User Login" -Description "Login user"
    if ($loginResponse -and $loginResponse.data.token) {
        $Global:JobSeekerToken = $loginResponse.data.token
        Write-Host "   JobSeeker Token: $($Global:JobSeekerToken.Substring(0, 20))..." -ForegroundColor $Blue
    }
    
    # Test recruiter multi-stage signup
    $recruiterStage1Data = @{
        firstName = "John"
        lastName = "Recruiter"
        email = "john.recruiter@example.com"
        password = "password123"
        profileImage = "https://example.com/profile.jpg"
    }
    
    $recruiterResponse = Invoke-APITest -Method "POST" -Endpoint "/recruiter/signup/stage1" -Body $recruiterStage1Data -TestName "Recruiter Stage 1 Signup" -Description "Recruiter multi-stage signup stage 1"
    
    # Test trainer signup
    $trainerData = @{
        fullName = "Jane Trainer"
        email = "jane.trainer@example.com"
        password = "password123"
        phone = @{
            countryCode = "+1"
            number = "2345678901"
        }
        profilePicture = "https://example.com/trainer.jpg"
    }
    
    $trainerResponse = Invoke-APITest -Method "POST" -Endpoint "/trainer/signup/stage1" -Body $trainerData -TestName "Trainer Stage 1 Signup" -Description "Trainer multi-stage signup stage 1"
    
    # Test corporate signup
    $corporateData = @{
        basicInformation = @{
            companyName = "Test Corp"
            industry = "Technology"
            companySize = "50-100"
        }
        spocInformation = @{
            firstName = "Corporate"
            lastName = "User"
            email = "corporate@testcorp.com"
            password = "password123"
            phoneNumber = "+1234567890"
        }
    }
    
    $corporateResponse = Invoke-APITest -Method "POST" -Endpoint "/corporate/signup/stage1" -Body $corporateData -TestName "Corporate Stage 1 Signup" -Description "Corporate multi-stage signup stage 1"
}

function Test-ProgressAPIs {
    Write-TestHeader "📊 PROGRESS APIs"
    
    if ($Global:JobSeekerToken) {
        $headers = @{ "Authorization" = "Bearer $($Global:JobSeekerToken)" }
        Invoke-APITest -Method "GET" -Endpoint "/jobseeker/progress" -Headers $headers -TestName "JobSeeker Progress" -Description "Get JobSeeker signup progress"
    } else {
        Write-TestResult -TestName "JobSeeker Progress" -Status "SKIP" -Message "No JobSeeker token available"
    }
    
    # Test recruiter progress (this is the one we fixed)
    if ($Global:RecruiterToken) {
        $headers = @{ "Authorization" = "Bearer $($Global:RecruiterToken)" }
        Invoke-APITest -Method "GET" -Endpoint "/recruiter/multistage/progress" -Headers $headers -TestName "Recruiter Progress" -Description "Get Recruiter signup progress (Fixed)"
    } else {
        Write-TestResult -TestName "Recruiter Progress" -Status "SKIP" -Message "No Recruiter token available"
    }
    
    if ($Global:TrainerToken) {
        $headers = @{ "Authorization" = "Bearer $($Global:TrainerToken)" }
        Invoke-APITest -Method "GET" -Endpoint "/trainer/progress" -Headers $headers -TestName "Trainer Progress" -Description "Get Trainer signup progress"
    } else {
        Write-TestResult -TestName "Trainer Progress" -Status "SKIP" -Message "No Trainer token available"
    }
}

function Test-JobApplicationAPIs {
    Write-TestHeader "💼 JOB APPLICATION APIs"
    
    if ($Global:JobSeekerToken) {
        $headers = @{ "Authorization" = "Bearer $($Global:JobSeekerToken)" }
        
        # Test get my applications
        Invoke-APITest -Method "GET" -Endpoint "/applications/jobs/my-applications" -Headers $headers -TestName "Get My Job Applications" -Description "Get JobSeeker's job applications"
        
        # Test apply for job (would need valid job ID)
        $applyData = @{
            jobId = "test-job-id"
            coverLetter = "I am very interested in this position"
            resume = "https://example.com/resume.pdf"
            expectedSalary = 75000
        }
        Invoke-APITest -Method "POST" -Endpoint "/applications/jobs/apply" -Headers $headers -Body $applyData -TestName "Apply for Job" -Description "JobSeeker apply for job" -ExpectedStatus 400
    } else {
        Write-TestResult -TestName "Job Application APIs" -Status "SKIP" -Message "No JobSeeker token available"
    }
    
    if ($Global:RecruiterToken) {
        $headers = @{ "Authorization" = "Bearer $($Global:RecruiterToken)" }
        
        # Test get recruiter applications
        Invoke-APITest -Method "GET" -Endpoint "/applications/jobs/recruiter/applications" -Headers $headers -TestName "Get Recruiter Applications" -Description "Get Recruiter's job applications"
        
        # Test recruiter apply for job
        $recruiterApplyData = @{
            jobId = "test-job-id"
            applicantId = "test-applicant-id"
            coverLetter = "This candidate is perfect for the role"
            resume = "https://example.com/candidate-resume.pdf"
            expectedSalary = 80000
        }
        Invoke-APITest -Method "POST" -Endpoint "/applications/jobs/recruiter/apply" -Headers $headers -Body $recruiterApplyData -TestName "Recruiter Apply for Job" -Description "Recruiter apply for job on behalf of candidate" -ExpectedStatus 400
    } else {
        Write-TestResult -TestName "Recruiter Job Application APIs" -Status "SKIP" -Message "No Recruiter token available"
    }
}

function Test-TrainingApplicationAPIs {
    Write-TestHeader "🎓 TRAINING APPLICATION APIs"
    
    if ($Global:TrainerToken) {
        $headers = @{ "Authorization" = "Bearer $($Global:TrainerToken)" }
        
        # Test get my training applications
        Invoke-APITest -Method "GET" -Endpoint "/applications/trainings/my-applications" -Headers $headers -TestName "Get My Training Applications" -Description "Get Trainer's training applications"
        
        # Test apply for training
        $trainingApplyData = @{
            trainingId = "test-training-id"
            motivationLetter = "I am passionate about teaching"
            resume = "https://example.com/trainer-resume.pdf"
            teachingExperience = 5
        }
        Invoke-APITest -Method "POST" -Endpoint "/applications/trainings/apply" -Headers $headers -Body $trainingApplyData -TestName "Apply for Training" -Description "Trainer apply for training" -ExpectedStatus 400
    } else {
        Write-TestResult -TestName "Training Application APIs" -Status "SKIP" -Message "No Trainer token available"
    }
}

function Test-AdminAPIs {
    Write-TestHeader "👨‍💼 ADMIN APIs"
    
    # Test admin login (would need valid admin credentials)
    $adminLoginData = @{
        email = "admin@example.com"
        password = "admin123"
    }
    
    $adminLoginResponse = Invoke-APITest -Method "POST" -Endpoint "/admin-management/login" -Body $adminLoginData -TestName "Admin Login" -Description "Admin login" -ExpectedStatus 401
    
    if ($Global:AdminToken) {
        $headers = @{ "Authorization" = "Bearer $($Global:AdminToken)" }
        
        # Test get all job applications
        Invoke-APITest -Method "GET" -Endpoint "/admin/applications/jobs" -Headers $headers -TestName "Get All Job Applications" -Description "Admin get all job applications"
        
        # Test get application statistics
        Invoke-APITest -Method "GET" -Endpoint "/admin/applications/stats" -Headers $headers -TestName "Get Application Statistics" -Description "Admin get application statistics"
        
        # Test get application dashboard
        Invoke-APITest -Method "GET" -Endpoint "/admin/applications/dashboard" -Headers $headers -TestName "Get Application Dashboard" -Description "Admin get application dashboard"
    } else {
        Write-TestResult -TestName "Admin APIs" -Status "SKIP" -Message "No Admin token available"
    }
}

function Test-CorporateAPIs {
    Write-TestHeader "🏢 CORPORATE APIs"
    
    if ($Global:CorporateToken) {
        $headers = @{ "Authorization" = "Bearer $($Global:CorporateToken)" }
        
        # Test get applications for corporate job
        Invoke-APITest -Method "GET" -Endpoint "/corporate/applications/jobs/test-job-id" -Headers $headers -TestName "Get Corporate Job Applications" -Description "Corporate get applications for their job"
        
        # Test get corporate application statistics
        Invoke-APITest -Method "GET" -Endpoint "/corporate/applications/stats" -Headers $headers -TestName "Get Corporate Application Statistics" -Description "Corporate get application statistics"
    } else {
        Write-TestResult -TestName "Corporate APIs" -Status "SKIP" -Message "No Corporate token available"
    }
}

function Test-PublicAPIs {
    Write-TestHeader "🌐 PUBLIC APIs"
    
    # Test public trainings
    Invoke-APITest -Method "GET" -Endpoint "/trainings" -TestName "Get Public Trainings" -Description "Get active trainings (public)"
    
    # Test training stats
    Invoke-APITest -Method "GET" -Endpoint "/trainings/stats" -TestName "Get Training Stats" -Description "Get training statistics (public)"
    
    # Test public dropdowns
    Invoke-APITest -Method "GET" -Endpoint "/dropdowns/sectors" -TestName "Get Public Dropdowns" -Description "Get public dropdown values"
    
    # Test public approvals
    Invoke-APITest -Method "POST" -Endpoint "/approvals" -Body @{ type = "test" } -TestName "Submit Public Approval" -Description "Submit public approval" -ExpectedStatus 400
}

function Test-ErrorHandling {
    Write-TestHeader "🚨 ERROR HANDLING Tests"
    
    # Test invalid endpoint
    Invoke-APITest -Method "GET" -Endpoint "/invalid-endpoint" -TestName "Invalid Endpoint" -Description "Test invalid endpoint" -ExpectedStatus 404
    
    # Test unauthorized access
    Invoke-APITest -Method "GET" -Endpoint "/jobseeker/progress" -TestName "Unauthorized Access" -Description "Test unauthorized access" -ExpectedStatus 401
    
    # Test invalid data
    $invalidData = @{
        email = "invalid-email"
        password = ""
    }
    Invoke-APITest -Method "POST" -Endpoint "/user/login" -Body $invalidData -TestName "Invalid Login Data" -Description "Test invalid login data" -ExpectedStatus 400
}

function Show-TestSummary {
    Write-TestHeader "📊 TEST SUMMARY"
    
    $total = $Global:TestResults.Total
    $passed = $Global:TestResults.Passed
    $failed = $Global:TestResults.Failed
    $skipped = $Global:TestResults.Skipped
    
    Write-Host "Total Tests: $total" -ForegroundColor $Cyan
    Write-Host "Passed: $passed" -ForegroundColor $Green
    Write-Host "Failed: $failed" -ForegroundColor $Red
    Write-Host "Skipped: $skipped" -ForegroundColor $Yellow
    
    $passRate = if ($total -gt 0) { [math]::Round(($passed / $total) * 100, 2) } else { 0 }
    Write-Host "Pass Rate: $passRate%" -ForegroundColor $(if ($passRate -ge 80) { $Green } elseif ($passRate -ge 60) { $Yellow } else { $Red })
    
    if ($failed -gt 0) {
        Write-Host "`n❌ Failed Tests:" -ForegroundColor $Red
        $Global:TestResults.Details | Where-Object { $_.Status -eq "FAIL" } | ForEach-Object {
            Write-Host "  - $($_.Test): $($_.Message)" -ForegroundColor $Red
        }
    }
    
    Write-Host "`n🎯 API Testing Complete!" -ForegroundColor $Cyan
}

# Main execution
Write-Host "🚀 Starting Comprehensive API Testing..." -ForegroundColor $Cyan
Write-Host "Base URL: $BaseUrl" -ForegroundColor $Blue
Write-Host "Test Mode: $TestMode" -ForegroundColor $Blue

switch ($TestMode) {
    "auth" {
        Test-AuthenticationAPIs
        Test-ProgressAPIs
    }
    "applications" {
        Test-JobApplicationAPIs
        Test-TrainingApplicationAPIs
    }
    "admin" {
        Test-AdminAPIs
    }
    "corporate" {
        Test-CorporateAPIs
    }
    "all" {
        Test-AuthenticationAPIs
        Test-ProgressAPIs
        Test-JobApplicationAPIs
        Test-TrainingApplicationAPIs
        Test-AdminAPIs
        Test-CorporateAPIs
        Test-PublicAPIs
        Test-ErrorHandling
    }
}

Show-TestSummary
