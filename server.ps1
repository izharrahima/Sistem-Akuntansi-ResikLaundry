param(
    [int]$Port = 8080
)

$port = $Port
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
try{
    $listener.Start()
}catch{
    Write-Host "Failed to start listener on port $port. Error: $_" -ForegroundColor Red
    exit 1
}
Write-Host "Server running at http://localhost:$port/"
Write-Host "Press Ctrl+C to stop"

while ($true) {
    $context = $listener.GetContext()
    $request = $context.Request
    $response = $context.Response
    
    $path = $request.Url.LocalPath
    if ($path -eq "/") { $path = "/index.html" }
    
    $filePath = "." + $path
    
    if (Test-Path $filePath) {
        $content = [System.IO.File]::ReadAllBytes($filePath)
        $response.ContentLength64 = $content.Length
        
        # Set content type
        if ($filePath -like "*.html") { $response.ContentType = "text/html; charset=utf-8" }
        elseif ($filePath -like "*.css") { $response.ContentType = "text/css" }
        elseif ($filePath -like "*.js") { $response.ContentType = "application/javascript" }
        
        $response.OutputStream.Write($content, 0, $content.Length)
    } else {
        $response.StatusCode = 404
        $response.StatusDescription = "Not Found"
        $content = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
        $response.ContentLength64 = $content.Length
        $response.OutputStream.Write($content, 0, $content.Length)
    }
    
    $response.Close()
}
