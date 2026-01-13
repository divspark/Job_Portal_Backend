# Test Corporate Signup API with Frontend Payload Structure
$BaseUrl = "http://localhost:8006/api/v1"

Write-Host "🏢 Testing Corporate Signup API" -ForegroundColor Cyan
Write-Host "Base URL: $BaseUrl" -ForegroundColor Blue

# Test Corporate Stage 1 Signup with Frontend Payload Structure
Write-Host "`n1. Testing Corporate Stage 1 Signup..." -ForegroundColor Yellow

$corporatePayload = @{
    basicInformation = @{
        companyName = "Test Corporation $(Get-Random)"
        companyLogo = "https://example.com/logo.png"
        companyContactNumber = @{
            number = "1234567890"
            countryCode = "+1"
        }
        companyEmail = "corporate$(Get-Random)@testcorp.com"
        password = "Password123!"
        confirmPassword = "Password123!"
        websiteURL = "https://testcorp.com"
        companyType = "Technology"
    }
    spocInformation = @{
        fullName = "John Corporate SPOC"
        contactNumber = @{
            number = "9876543210"
            countryCode = "+1"
        }
        email = "spoc$(Get-Random)@testcorp.com"
    }
} | ConvertTo-Json -Depth 5

Write-Host "Payload Structure:" -ForegroundColor Gray
Write-Host $corporatePayload -ForegroundColor Gray

try {
    $response = Invoke-WebRequest -Uri "$BaseUrl/corporate/signup/stage1" -Method POST -Body $corporatePayload -ContentType "application/json" -TimeoutSec 15
    $data = $response.Content | ConvertFrom-Json
    
    Write-Host "✅ Corporate Stage 1 Signup SUCCESS!" -ForegroundColor Green
    Write-Host "   Status Code: $($response.StatusCode)" -ForegroundColor Green
    Write-Host "   Message: $($data.message)" -ForegroundColor Green
    Write-Host "   Company Name: $($data.data.companyName)" -ForegroundColor Gray
    Write-Host "   Company Email: $($data.data.companyEmail)" -ForegroundColor Gray
    Write-Host "   Signup Progress: $($data.data.signupProgress)%" -ForegroundColor Gray
    Write-Host "   Completed Stages: $($data.data.completedStages -join ', ')" -ForegroundColor Gray
    Write-Host "   Current Stage: $($data.data.currentStage)" -ForegroundColor Gray
    Write-Host "   Status: $($data.data.status)" -ForegroundColor Gray
    
    if ($data.data.token) {
        $token = $data.data.token
        Write-Host "   Token: $($token.Substring(0, 30))..." -ForegroundColor Gray
        
        # Test Corporate Stage 2 Signup (if token available)
        Write-Host "`n2. Testing Corporate Stage 2 Signup..." -ForegroundColor Yellow
        
        $stage2Payload = @{
            spocInformation = @{
                fullName = "John Corporate SPOC Updated"
                contactNumber = @{
                    number = "9876543210"
                    countryCode = "+1"
                }
                email = "spoc$(Get-Random)@testcorp.com"
            }
            companyDetails = @{
                industry = "Technology"
                companySize = "50-100"
                location = "San Francisco, CA"
                description = "A leading technology company"
            }
        } | ConvertTo-Json -Depth 5
        
        $headers = @{
            "Authorization" = "Bearer $token"
            "Content-Type" = "application/json"
        }
        
        try {
            $stage2Response = Invoke-WebRequest -Uri "$BaseUrl/corporate/signup/stage2" -Method POST -Body $stage2Payload -Headers $headers -ContentType "application/json" -TimeoutSec 15
            $stage2Data = $stage2Response.Content | ConvertFrom-Json
            
            Write-Host "✅ Corporate Stage 2 Signup SUCCESS!" -ForegroundColor Green
            Write-Host "   Status Code: $($stage2Response.StatusCode)" -ForegroundColor Green
            Write-Host "   Message: $($stage2Data.message)" -ForegroundColor Green
            Write-Host "   Signup Progress: $($stage2Data.data.signupProgress)%" -ForegroundColor Green
            Write-Host "   Completed Stages: $($stage2Data.data.completedStages -join ', ')" -ForegroundColor Gray
            Write-Host "   Status: $($stage2Data.data.status)" -ForegroundColor Gray
        } catch {
            Write-Host "❌ Corporate Stage 2 Signup FAILED!" -ForegroundColor Red
            Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
            if ($_.Exception.Response) {
                $errorBody = $_.Exception.Response.GetResponseStream()
                $reader = New-Object System.IO.StreamReader($errorBody)
                $errorContent = $reader.ReadToEnd()
                Write-Host "   Response: $errorContent" -ForegroundColor Red
            }
        }
    }
    
} catch {
    Write-Host "❌ Corporate Stage 1 Signup FAILED!" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $errorBody = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($errorBody)
        $errorContent = $reader.ReadToEnd()
        Write-Host "   Response: $errorContent" -ForegroundColor Red
    }
}

Write-Host "`n🎯 Corporate Signup API Test Complete!" -ForegroundColor Cyan
