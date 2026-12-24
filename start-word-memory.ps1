$ErrorActionPreference = 'Stop'
$port = 18767
$homeDir = Join-Path $env:LOCALAPPDATA 'WordMemoryPhrases220B225'
[IO.Directory]::CreateDirectory($homeDir) | Out-Null
$rootFile = Join-Path $homeDir 'current-root.txt'
[IO.File]::WriteAllText($rootFile, $PSScriptRoot, (New-Object Text.UTF8Encoding($false)))
$baseUrl = "http://localhost:$port/"
$listener = New-Object Net.Sockets.TcpListener([Net.IPAddress]::Loopback, $port)
try { $listener.Start() } catch {
  try {
    $health = Invoke-WebRequest ($baseUrl + '__wm_health') -UseBasicParsing -TimeoutSec 3
    if ($health.Content -eq 'word-memory-phrases220-b225-stable-v1') { Start-Process ($baseUrl + '?launch=' + [DateTime]::UtcNow.Ticks); exit }
  } catch {}
  Write-Host 'Port 18767 is in use. Close the other application and try again.'
  Read-Host 'Press Enter'; exit 1
}
Start-Process ($baseUrl + '?launch=' + [DateTime]::UtcNow.Ticks)
Write-Host 'Word Memory is running. Keep this window open while studying.'
Write-Host 'Future versions use the same localhost address and browser storage.'
try {
  while ($true) {
    $client = $listener.AcceptTcpClient()
    try {
      $stream = $client.GetStream(); $stream.ReadTimeout = 5000
      $reader = New-Object IO.StreamReader($stream, [Text.Encoding]::ASCII, $false, 1024, $true)
      $request = $reader.ReadLine(); if (-not $request) { continue }
      while ($reader.ReadLine()) {}
      $parts = $request.Split(' '); $method = $parts[0]
      $urlPath = [Uri]::UnescapeDataString(($parts[1].Split('?')[0]))
      $status = '200 OK'; $mime = 'text/plain; charset=utf-8'; $bytes = [byte[]]@()
      if ($method -notin @('GET','HEAD')) { $status='405 Method Not Allowed' }
      elseif ($urlPath -eq '/__wm_health') { $bytes=[Text.Encoding]::UTF8.GetBytes('word-memory-phrases220-b225-stable-v1') }
      else {
        $root = [IO.Path]::GetFullPath([IO.File]::ReadAllText($rootFile).Trim())
        if ($urlPath -eq '/') { $urlPath='/index.html' }
        $file = [IO.Path]::GetFullPath((Join-Path $root ($urlPath.TrimStart('/').Replace('/',[IO.Path]::DirectorySeparatorChar))))
        if (-not $file.StartsWith($root.TrimEnd([IO.Path]::DirectorySeparatorChar) + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase) -or -not [IO.File]::Exists($file)) { $status='404 Not Found' }
        elseif ([IO.Path]::GetExtension($file) -in @('.ps1','.bat')) { $status='403 Forbidden' }
        else {
          $bytes = [IO.File]::ReadAllBytes($file)
          switch ([IO.Path]::GetExtension($file).ToLowerInvariant()) {
            '.html' {$mime='text/html; charset=utf-8'} '.js' {$mime='application/javascript; charset=utf-8'}
            '.css' {$mime='text/css; charset=utf-8'} '.json' {$mime='application/json; charset=utf-8'}
            '.png' {$mime='image/png'} '.jpg' {$mime='image/jpeg'} '.jpeg' {$mime='image/jpeg'}
            '.svg' {$mime='image/svg+xml'} '.wav' {$mime='audio/wav'} '.mp3' {$mime='audio/mpeg'}
            '.woff2' {$mime='font/woff2'} default {$mime='application/octet-stream'}
          }
        }
      }
      $header = "HTTP/1.1 $status`r`nContent-Type: $mime`r`nContent-Length: $($bytes.Length)`r`nCache-Control: no-store`r`nConnection: close`r`n`r`n"
      $headBytes=[Text.Encoding]::ASCII.GetBytes($header);$stream.Write($headBytes,0,$headBytes.Length)
      if ($method -ne 'HEAD' -and $bytes.Length) { $stream.Write($bytes,0,$bytes.Length) };$stream.Flush()
    } catch {} finally { $client.Close() }
  }
} finally { $listener.Stop() }
