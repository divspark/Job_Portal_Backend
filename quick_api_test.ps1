# Quick API Test Script
$BaseUrl = "http://localhost:8006/api/v1"

Write-Host "🚀 Quick API Testing - Job Portal Backend" -ForegroundColor Cyan
Write-Host "Base URL: $BaseUrl" -ForegroundColor Blue

# Test 1: Health Check (if available)
Write-Host "`n1. Testing Server Health..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "$BaseUrl/health" -Method GET -TimeoutSec 5
    Write-Host "✅ Server is running (Status: $($response.StatusCode))" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Health endpoint not available or server not responding" -ForegroundColor Yellow
}

# Test 2: Public Trainings
Write-Host "`n2. Testing Public Trainings..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "$BaseUrl/trainings" -Method GET -TimeoutSec 10
    $data = $response.Content | ConvertFrom-Json
    Write-Host "✅ Public trainings endpoint working" -ForegroundColor Green
    Write-Host "   Response: $($data.message)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Public trainings endpoint failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: Training Stats
Write-Host "`n3. Testing Training Stats..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "$BaseUrl/trainings/stats" -Method GET -TimeoutSec 10
    $data = $response.Content | ConvertFrom-Json
    Write-Host "✅ Training stats endpoint working" -ForegroundColor Green
    Write-Host "   Response: $($data.message)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Training stats endpoint failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 4: User Registration (should work)
Write-Host "`n4. Testing User Registration..." -ForegroundColor Yellow
$userData = @{
    firstName = "Test"
    lastName = "User"
    email = "testuser$(Get-Random)@example.com"
    password = "password123"
    phoneNumber = "+1234567890"
    role = "jobseeker"
} | ConvertTo-Json

try {
    $response = Invoke-WebRequest -Uri "$BaseUrl/user/register" -Method POST -Body $userData -ContentType "application/json" -TimeoutSec 10
    $data = $response.Content | ConvertFrom-Json
    Write-Host "✅ User registration working" -ForegroundColor Green
    Write-Host "   Response: $($data.message)" -ForegroundColor Gray
} catch {
    Write-Host "❌ User registration failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 5: User Login (should work)
Write-Host "`n5. Testing User Login..." -ForegroundColor Yellow
$loginData = @{
    email = "testuser@example.com"
    password = "password123"
    role = "jobseeker"
} | ConvertTo-Json

try {
    $response = Invoke-WebRequest -Uri "$BaseUrl/user/login" -Method POST -Body $loginData -ContentType "application/json" -TimeoutSec 10
    $data = $response.Content | ConvertFrom-Json
    if ($data.status -and $data.data.token) {
        Write-Host "✅ User login working" -ForegroundColor Green
        Write-Host "   Token: $($data.data.token.Substring(0, 20))..." -ForegroundColor Gray
        $token = $data.data.token
    } else {
        Write-Host "❌ User login failed: Invalid response format" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ User login failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 6: Recruiter Multi-Stage Signup Stage 1
Write-Host "`n6. Testing Recruiter Multi-Stage Signup Stage 1..." -ForegroundColor Yellow
$recruiterData = @{
    firstName = "John"
    lastName = "Recruiter"
    email = "john.recruiter$(Get-Random)@example.com"
    password = "password123"
    profileImage = "https://example.com/profile.jpg"
} | ConvertTo-Json

try {
    $response = Invoke-WebRequest -Uri "$BaseUrl/recruiter/signup/stage1" -Method POST -Body $recruiterData -ContentType "application/json" -TimeoutSec 10
    $data = $response.Content | ConvertFrom-Json
    Write-Host "✅ Recruiter signup stage 1 working" -ForegroundColor Green
    Write-Host "   Response: $($data.message)" -ForegroundColor Gray
    if ($data.status -and $data.data.token) {
        $recruiterToken = $data.data.token
        Write-Host "   Recruiter Token: $($recruiterToken.Substring(0, 20))..." -ForegroundColor Gray
    }
} catch {
    Write-Host "❌ Recruiter signup stage 1 failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 7: Recruiter Progress (The Fixed Endpoint)
Write-Host "`n7. Testing Recruiter Progress (Fixed Endpoint)..." -ForegroundColor Yellow
if ($recruiterToken) {
    $headers = @{
        "Authorization" = "Bearer $recruiterToken"
        "Content-Type" = "application/json"
    }
    
    try {
        $response = Invoke-WebRequest -Uri "$BaseUrl/recruiter/multistage/progress" -Method GET -Headers $headers -TimeoutSec 10
        $data = $response.Content | ConvertFrom-Json
        Write-Host "✅ Recruiter progress endpoint working" -ForegroundColor Green
        Write-Host "   Progress: $($data.data.signupProgress)%" -ForegroundColor Green
        Write-Host "   Completed Stages: $($data.data.completedStages -join ', ')" -ForegroundColor Gray
        Write-Host "   Current Stage: $($data.data.currentStage)" -ForegroundColor Gray
    } catch {
        Write-Host "❌ Recruiter progress endpoint failed: $($_.Exception.Message)" -ForegroundColor Red
    }
} else {
    Write-Host "⏭️  Skipping recruiter progress test (no token)" -ForegroundColor Yellow
}

# Test 8: Trainer Multi-Stage Signup Stage 1
Write-Host "`n8. Testing Trainer Multi-Stage Signup Stage 1..." -ForegroundColor Yellow
$trainerData = @{
    fullName = "Jane Trainer"
    email = "jane.trainer$(Get-Random)@example.com"
    password = "password123"
    phone = @{
        countryCode = "+1"
        number = "2345678901"
    }
    profilePicture = "https://example.com/trainer.jpg"
} | ConvertTo-Json

try {
    $response = Invoke-WebRequest -Uri "$BaseUrl/trainer/signup/stage1" -Method POST -Body $trainerData -ContentType "application/json" -TimeoutSec 10
    $data = $response.Content | ConvertFrom-Json
    Write-Host "✅ Trainer signup stage 1 working" -ForegroundColor Green
    Write-Host "   Response: $($data.message)" -ForegroundColor Gray
    if ($data.status -and $data.data.token) {
        $trainerToken = $data.data.token
        Write-Host "   Trainer Token: $($trainerToken.Substring(0, 20))..." -ForegroundColor Gray
    }
} catch {
    Write-Host "❌ Trainer signup stage 1 failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 9: Trainer Progress
Write-Host "`n9. Testing Trainer Progress..." -ForegroundColor Yellow
if ($trainerToken) {
    $headers = @{
        "Authorization" = "Bearer $trainerToken"
        "Content-Type" = "application/json"
    }
    
    try {
        $response = Invoke-WebRequest -Uri "$BaseUrl/trainer/progress" -Method GET -Headers $headers -TimeoutSec 10
        $data = $response.Content | ConvertFrom-Json
        Write-Host "✅ Trainer progress endpoint working" -ForegroundColor Green
        Write-Host "   Progress: $($data.data.signupProgress)%" -ForegroundColor Green
        Write-Host "   Completed Stages: $($data.data.completedStages -join ', ')" -ForegroundColor Gray
    } catch {
        Write-Host "❌ Trainer progress endpoint failed: $($_.Exception.Message)" -ForegroundColor Red
    }
} else {
    Write-Host "⏭️  Skipping trainer progress test (no token)" -ForegroundColor Yellow
}

# Test 10: Corporate Multi-Stage Signup Stage 1
Write-Host "`n10. Testing Corporate Multi-Stage Signup Stage 1..." -ForegroundColor Yellow
$corporateData = @{
    basicInformation = @{
        companyName = "Test Corp $(Get-Random)"
        industry = "Technology"
        companySize = "50-100"
    }
    spocInformation = @{
        firstName = "Corporate"
        lastName = "User"
        email = "corporate$(Get-Random)@testcorp.com"
        password = "password123"
        phoneNumber = "+1234567890"
    }
} | ConvertTo-Json

try {
    $response = Invoke-WebRequest -Uri "$BaseUrl/corporate/signup/stage1" -Method POST -Body $corporateData -ContentType "application/json" -TimeoutSec 10
    $data = $response.Content | ConvertFrom-Json
    Write-Host "✅ Corporate signup stage 1 working" -ForegroundColor Green
    Write-Host "   Response: $($data.message)" -ForegroundColor Gray
    if ($data.status -and $data.data.token) {
        $corporateToken = $data.data.token
        Write-Host "   Corporate Token: $($corporateToken.Substring(0, 20))..." -ForegroundColor Gray
    }
} catch {
    Write-Host "❌ Corporate signup stage 1 failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n🎯 Quick API Testing Complete!" -ForegroundColor Cyan
Write-Host "`nNote: Some tests may fail due to missing data (like job IDs, training IDs) but the endpoints should be accessible." -ForegroundColor Yellow
