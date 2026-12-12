# Founder-run official acquisition only. Never called by builds, tests or the frontend.
$ErrorActionPreference = 'Stop'
$projectRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../..'))
$incoming = Join-Path $projectRoot 'knowledge/datasets/incoming'
foreach ($part in @('knowledge', 'knowledge/datasets', 'knowledge/datasets/incoming')) {
  $entry = Get-Item -LiteralPath (Join-Path $projectRoot $part)
  if ($entry.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Unsafe acquisition directory' }
}
$metadata = Join-Path $incoming 'quranenc-en-list.json'
$database = Join-Path $incoming 'english_rwwad.sqlite'
if ((Test-Path -LiteralPath $metadata) -or (Test-Path -LiteralPath $database)) { throw 'Acquisition outputs already exist; preserve them and inspect before retrying' }
# No API key, alternate host, retries, PDF extraction or footnote-stripping option.
Invoke-WebRequest -Uri 'https://quranenc.com/api/v1/translations/list/en/' -OutFile $metadata -MaximumRedirection 0 -TimeoutSec 30
$list = [IO.File]::ReadAllText($metadata) | ConvertFrom-Json
$selected = @($list.translations | Where-Object { $_.key -eq 'english_rwwad' })
if ($selected.Count -ne 1 -or -not $selected[0].version -or $selected[0].title -notmatch 'Rowwad|Rwwad|رواد') { throw 'Current Rowwad identity/version not established; retain metadata for review' }
$url = [Uri]$selected[0].database_uncompressed_url
if (-not $url.IsAbsoluteUri -or $url.Scheme -ne 'https' -or $url.Host -ne 'quranenc.com' -or $url.AbsolutePath -notmatch '\.sqlite$' -or $url.UserInfo) { throw 'No allowlisted official uncompressed SQLite download in current metadata; stop' }
Invoke-WebRequest -Uri $url.AbsoluteUri -OutFile $database -MaximumRedirection 0 -TimeoutSec 60
if ((Get-Item -LiteralPath $database).Length -gt 33554432) { throw 'Dataset exceeds current bounded intake size; quarantine, do not import' }
Get-FileHash -Algorithm SHA256 -LiteralPath $metadata, $database
Write-Output ('Acquired for inspection only. Key: english_rwwad; API version: ' + $selected[0].version)
Write-Output 'No import, publication, scholarly review or AI permission is implied. Preserve both files and the complete current source terms.'
