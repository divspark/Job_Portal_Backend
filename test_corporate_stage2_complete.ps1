# Test Corporate Stage 2 with Both Company Types
$BaseUrl = "http://localhost:8006/api/v1"

Write-Host "🏢 Testing Corporate Stage 2 - Both Company Types" -ForegroundColor Cyan
Write-Host "Base URL: $BaseUrl" -ForegroundColor Blue

# Test 1: Private Company Stage 2
Write-Host "`n1. Testing Private Company Stage 2..." -ForegroundColor Yellow

# First create a private company in stage 1
$privateCompanyStage1 = @{
    basicInformation = @{
        companyName = "Private Test Corp $(Get-Random)"
        companyLogo = "https://example.com/private-logo.png"
        companyContactNumber = @{
            number = "1234567890"
            countryCode = "+1"
        }
        companyEmail = "private$(Get-Random)@testcorp.com"
        password = "Password123!"
        confirmPassword = "Password123!"
        websiteURL = "https://privatecorp.com"
        companyType = "privateCompany"
    }
    spocInformation = @{
        fullName = "Private Company SPOC"
        contactNumber = @{
            number = "9876543210"
            countryCode = "+1"
        }
        email = "private-spoc$(Get-Random)@testcorp.com"
    }
} | ConvertTo-Json -Depth 5

Write-Host "Creating Private Company Stage 1..." -ForegroundColor Gray
try {
    $stage1Response = Invoke-WebRequest -Uri "$BaseUrl/corporate/signup/stage1" -Method POST -Body $privateCompanyStage1 -ContentType "application/json" -TimeoutSec 15
    $stage1Data = $stage1Response.Content | ConvertFrom-Json
    
    if ($stage1Data.status -and $stage1Data.data.token) {
        $privateToken = $stage1Data.data.token
        Write-Host "✅ Private Company Stage 1 Created" -ForegroundColor Green
        Write-Host "   Token: $($privateToken.Substring(0, 30))..." -ForegroundColor Gray
        
        # Now test stage 2 with private company data
        $privateCompanyStage2 = @{
            currentAddress = "123 Private Street, Tech District"
            city = "San Francisco"
            state = "California"
            pincode = "94105"
            industryType = "services"
            panCardNumber = "ABCDE1234F"
            panCardFile = "https://example.com/pan-card.pdf"
            gstin = "29ABCDE1234F1Z5"
            bankName = "Private Bank"
            bankAccountNumber = "1234567890123456"
            ifscCode = "PRIV0001234"
            chequeOrStatementFile = "https://example.com/cancel-cheque.pdf"
        } | ConvertTo-Json -Depth 5
        
        Write-Host "`nTesting Private Company Stage 2..." -ForegroundColor Gray
        $headers = @{
            "Authorization" = "Bearer $privateToken"
            "Content-Type" = "application/json"
        }
        
        try {
            $stage2Response = Invoke-WebRequest -Uri "$BaseUrl/corporate/signup/stage2" -Method POST -Body $privateCompanyStage2 -Headers $headers -ContentType "application/json" -TimeoutSec 15
            $stage2Data = $stage2Response.Content | ConvertFrom-Json
            
            Write-Host "✅ Private Company Stage 2 SUCCESS!" -ForegroundColor Green
            Write-Host "   Status Code: $($stage2Response.StatusCode)" -ForegroundColor Green
            Write-Host "   Message: $($stage2Data.message)" -ForegroundColor Green
            Write-Host "   Signup Progress: $($stage2Data.data.signupProgress)%" -ForegroundColor Green
            Write-Host "   Completed Stages: $($stage2Data.data.completedStages -join ', ')" -ForegroundColor Gray
            Write-Host "   Status: $($stage2Data.data.status)" -ForegroundColor Gray
            Write-Host "   Industry Type: $($stage2Data.data.industryType)" -ForegroundColor Gray
        } catch {
            Write-Host "❌ Private Company Stage 2 FAILED!" -ForegroundColor Red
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
    Write-Host "❌ Private Company Stage 1 FAILED!" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 2: Proprietorship Company Stage 2
Write-Host "`n2. Testing Proprietorship Company Stage 2..." -ForegroundColor Yellow

# First create a proprietorship company in stage 1
$proprietorshipStage1 = @{
    basicInformation = @{
        companyName = "Proprietorship Test Corp $(Get-Random)"
        companyLogo = "https://example.com/prop-logo.png"
        companyContactNumber = @{
            number = "1234567890"
            countryCode = "+1"
        }
        companyEmail = "prop$(Get-Random)@testcorp.com"
        password = "Password123!"
        confirmPassword = "Password123!"
        websiteURL = "https://proprietorshipcorp.com"
        companyType = "proprietorship"
    }
    spocInformation = @{
        fullName = "Proprietorship Company SPOC"
        contactNumber = @{
            number = "9876543210"
            countryCode = "+1"
        }
        email = "prop-spoc$(Get-Random)@testcorp.com"
    }
} | ConvertTo-Json -Depth 5

Write-Host "Creating Proprietorship Company Stage 1..." -ForegroundColor Gray
try {
    $stage1Response = Invoke-WebRequest -Uri "$BaseUrl/corporate/signup/stage1" -Method POST -Body $proprietorshipStage1 -ContentType "application/json" -TimeoutSec 15
    $stage1Data = $stage1Response.Content | ConvertFrom-Json
    
    if ($stage1Data.status -and $stage1Data.data.token) {
        $proprietorshipToken = $stage1Data.data.token
        Write-Host "✅ Proprietorship Company Stage 1 Created" -ForegroundColor Green
        Write-Host "   Token: $($proprietorshipToken.Substring(0, 30))..." -ForegroundColor Gray
        
        # Now test stage 2 with proprietorship data (no industryType)
        $proprietorshipStage2 = @{
            currentAddress = "456 Individual Street, Business Area"
            city = "New York"
            state = "New York"
            pincode = "10001"
            # Note: No industryType for proprietorship
            panCardNumber = "WXYZA5678G"
            panCardFile = "https://example.com/prop-pan-card.pdf"
            gstin = "36WXYZA5678G2H6"
            bankName = "Proprietorship Bank"
            bankAccountNumber = "9876543210987654"
            ifscCode = "PROP0009876"
            chequeOrStatementFile = "https://example.com/prop-cancel-cheque.pdf"
        } | ConvertTo-Json -Depth 5
        
        Write-Host "`nTesting Proprietorship Company Stage 2..." -ForegroundColor Gray
        $headers = @{
            "Authorization" = "Bearer $proprietorshipToken"
            "Content-Type" = "application/json"
        }
        
        try {
            $stage2Response = Invoke-WebRequest -Uri "$BaseUrl/corporate/signup/stage2" -Method POST -Body $proprietorshipStage2 -Headers $headers -ContentType "application/json" -TimeoutSec 15
            $stage2Data = $stage2Response.Content | ConvertFrom-Json
            
            Write-Host "✅ Proprietorship Company Stage 2 SUCCESS!" -ForegroundColor Green
            Write-Host "   Status Code: $($stage2Response.StatusCode)" -ForegroundColor Green
            Write-Host "   Message: $($stage2Data.message)" -ForegroundColor Green
            Write-Host "   Signup Progress: $($stage2Data.data.signupProgress)%" -ForegroundColor Green
            Write-Host "   Completed Stages: $($stage2Data.data.completedStages -join ', ')" -ForegroundColor Gray
            Write-Host "   Status: $($stage2Data.data.status)" -ForegroundColor Gray
            Write-Host "   Industry Type: $($stage2Data.data.industryType)" -ForegroundColor Gray
        } catch {
            Write-Host "❌ Proprietorship Company Stage 2 FAILED!" -ForegroundColor Red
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
    Write-Host "❌ Proprietorship Company Stage 1 FAILED!" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n🎯 Corporate Stage 2 Testing Complete!" -ForegroundColor Cyan
Write-Host "Both company types (Private and Proprietorship) have been tested with their respective stage 2 data structures." -ForegroundColor Blue
