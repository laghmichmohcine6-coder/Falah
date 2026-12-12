param([string]$TextFile = 'quran-uthmani.txt', [string]$MetadataFile = 'quran-data.xml')
$ErrorActionPreference = 'Stop'
$projectRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../..'))
$incomingRoot = Join-Path $projectRoot 'knowledge/datasets/incoming'
foreach ($part in @('knowledge', 'knowledge/datasets', 'knowledge/datasets/incoming')) {
  $entry = Get-Item -LiteralPath (Join-Path $projectRoot $part)
  if ($entry.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Unsafe intake directory' }
}
# Accept simple local filenames only; no arbitrary paths, downloads or executable XML.
foreach ($filename in @($TextFile, $MetadataFile)) {
  if ($filename -notmatch '^[a-zA-Z0-9][a-zA-Z0-9._-]*$') { throw 'Unsafe input filename' }
  $item = Get-Item -LiteralPath (Join-Path $incomingRoot $filename)
  if ($item.PSIsContainer -or ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) -or $item.Length -gt 33554432) { throw 'Unsafe input file' }
}
$settings = [Xml.XmlReaderSettings]::new()
$settings.DtdProcessing = [Xml.DtdProcessing]::Prohibit
$settings.XmlResolver = $null
$settings.MaxCharactersInDocument = 33554432
$reader = [Xml.XmlReader]::Create((Join-Path $incomingRoot $MetadataFile), $settings)
try {
  $document = [Xml.XmlDocument]::new()
  $document.XmlResolver = $null
  $document.Load($reader)
} finally { $reader.Dispose() }
$surahs = @($document.SelectNodes('/quran/suras/sura'))
if ($surahs.Count -ne 114) { throw 'Official metadata must contain 114 surahs' }
$counts = @(); $names = @(); $number = 1
foreach ($surah in $surahs) {
  if ([int]$surah.index -ne $number -or [int]$surah.ayas -lt 1) { throw 'Invalid surah metadata' }
  $counts += [int]$surah.ayas
  $names += [ordered]@{ number = $number; arabicName = [string]$surah.name; transliteration = [string]$surah.tname; englishName = [string]$surah.ename }
  $number++
}
if (($counts | Measure-Object -Sum).Sum -ne 6236) { throw 'Metadata numbering is not the selected 6236 convention' }
$profile = [ordered]@{ numbering = 'kufi-6236'; script = 'uthmani'; coverage = 'complete'; expectedSurahs = 114; expectedAyahs = 6236; surahAyahCounts = $counts; evidenceIds = @(); surahs = $names }
$profileFile = Join-Path $incomingRoot 'tanzil-profile.local.json'
if (Test-Path -LiteralPath $profileFile) {
  $existing = Get-Item -LiteralPath $profileFile
  if ($existing.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Unsafe profile output' }
  $priorProfile = [IO.File]::ReadAllText($profileFile) | ConvertFrom-Json
  if (($priorProfile | ConvertTo-Json -Depth 8 -Compress) -ne (($profile | ConvertTo-Json -Depth 8) | ConvertFrom-Json | ConvertTo-Json -Depth 8 -Compress)) { throw 'Profile changed; preserve prior evidence and investigate' }
} else {
  [IO.File]::WriteAllText($profileFile, ($profile | ConvertTo-Json -Depth 8), [Text.UTF8Encoding]::new($false))
}
Push-Location $projectRoot
try {
  & node scripts/knowledge/cli.ts tanzil-check $TextFile 'tanzil-profile.local.json'
  if ($LASTEXITCODE -ne 0) { throw 'Tanzil preflight failed; no import or approval was performed' }
  Get-FileHash -Algorithm SHA256 -LiteralPath (Join-Path $incomingRoot $TextFile), (Join-Path $incomingRoot $MetadataFile)
} finally { Pop-Location }
