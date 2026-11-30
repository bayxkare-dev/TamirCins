param(
    [Parameter(Mandatory)] [string]$InFile,
    [string]$OutDir = ".",
    [double]$Rate = 1.08
)
# "id|metin" satırlarını okur ve her biri için OutDir\id.wav yazar.
# Windows'un yerleşik Türkçe OneCore sesini (Tolga) WinRT üzerinden kullanır: internet ve anahtar gerekmez.
# Windows PowerShell 5.1 ile çalıştır (powershell.exe). PowerShell 7 (pwsh) WinRT türlerini yükleyemez.
$ErrorActionPreference = 'Stop'

if ($PSVersionTable.PSEdition -eq 'Core') {
    throw "Bu betik PowerShell 7 ile çalışmaz. 'powershell.exe' ile çalıştır."
}

Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media.SpeechSynthesis, ContentType = WindowsRuntime]
$null = [Windows.Storage.Streams.DataReader, Windows.Storage.Streams, ContentType = WindowsRuntime]

$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and
    $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
function Await($op, [Type]$t) {
    $task = $asTask.MakeGenericMethod($t).Invoke($null, @($op))
    $task.Wait(-1) | Out-Null
    $task.Result
}

$synth = New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$voice = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices | Where-Object { $_.Language -eq 'tr-TR' } | Select-Object -First 1
if (-not $voice) {
    throw "Türkçe ses bulunamadı. Ayarlar > Saat ve dil > Konuşma > Ses ekle bölümünden Türkçe sesi yükle."
}
$synth.Voice = $voice
$synth.Options.SpeakingRate = $Rate

New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

foreach ($line in Get-Content -Encoding UTF8 $InFile) {
    if ($line -notmatch '\|') { continue }          # boş ya da "id|metin" olmayan satırları atla
    $id, $text = $line -split '\|', 2
    $id = $id.Trim(); $text = $text.Trim()
    if (-not $id -or -not $text) { continue }

    $stream = Await ($synth.SynthesizeTextToStreamAsync($text)) ([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])
    $size = [uint32]$stream.Size
    $reader = New-Object Windows.Storage.Streams.DataReader($stream.GetInputStreamAt(0))
    $null = Await ($reader.LoadAsync($size)) ([uint32])
    $bytes = New-Object byte[] $size
    $reader.ReadBytes($bytes)
    $reader.Dispose(); $stream.Dispose()

    $out = Join-Path (Resolve-Path $OutDir) "$id.wav"
    [System.IO.File]::WriteAllBytes($out, $bytes)
    Write-Output "$id ok ($size bayt) ses=$($voice.DisplayName)"
}
