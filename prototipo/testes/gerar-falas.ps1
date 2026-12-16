# Windows PowerShell 5.1, vozes pt-BR locais e FFmpeg
$ErrorActionPreference='Stop'
Set-Location (Join-Path $PSScriptRoot '..')
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$speaker=[Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media.SpeechSynthesis, ContentType=WindowsRuntime]::new()
$voices=[Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices | Where-Object Language -eq 'pt-BR'
if(!$voices){throw 'Instale uma voz local pt-BR.'}
$async=[System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {$_.Name -eq 'AsTask' -and $_.IsGenericMethod -and $_.GetParameters().Count -eq 1 -and $_.GetGenericArguments().Count -eq 1} | Select-Object -First 1
$wait=$async.MakeGenericMethod([Windows.Media.SpeechSynthesis.SpeechSynthesisStream, Windows.Media.SpeechSynthesis, ContentType=WindowsRuntime])
$ff=(Get-ChildItem ../Library/revisao-codecs/imageio_ffmpeg/binaries/ffmpeg*.exe | Select-Object -First 1).FullName
if(!$ff){$ff='ffmpeg'}
$catalog=node -e "require('./aventura-dados');require('./vozes-criaturas');console.log(Buffer.from(JSON.stringify(Object.keys(AventuraDados.enemies).map(type=>VozesCriaturas.perfil({type})).filter(p=>p.voz))).toString('base64'))"
$actors=[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($catalog)) | ConvertFrom-Json
New-Item -ItemType Directory -Force audio/falas | Out-Null
foreach($actor in $actors){
 $speaker.Voice=@($voices)[[int]($actor.ritmo*100)%@($voices).Count]
 foreach($type in 'especial','morte'){
  $text=if($type -eq 'especial'){$actor.voz}else{$actor.fim}
  $task=$wait.Invoke($null,@($speaker.SynthesizeTextToStreamAsync($text)))
  $stream=$task.GetAwaiter().GetResult()
  $inputStream=[System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($stream)
  $rate=if($actor.familia -eq 'orc' -or $actor.chefe){.74}elseif($actor.familia -eq 'goblin'){1.18}else{.94}
  $rate*=.98+($actor.hz%15)*.005
  if($type -eq 'morte'){$rate*=.91}
  $hz=[int](32000*$rate)
  $tempo=[Math]::Round((1.04/$rate),3).ToString([Globalization.CultureInfo]::InvariantCulture)
  $argsF="-v error -y -i pipe:0 -af aresample=32000,asetrate=$hz,aresample=32000,atempo=$tempo,highpass=f=95,lowpass=f=5400,aecho=0.85:0.72:67:0.20,loudnorm=I=-17:TP=-2:LRA=7,aresample=32000 -ac 1 -b:a 80k audio/falas/$($actor.id)-$type.mp3"
  $info=[Diagnostics.ProcessStartInfo]::new($ff,$argsF)
  $info.WorkingDirectory=(Get-Location).Path
  $info.UseShellExecute=$false
  $info.RedirectStandardInput=$true
  $info.CreateNoWindow=$true
  $process=[Diagnostics.Process]::Start($info)
  $inputStream.CopyTo($process.StandardInput.BaseStream)
  $process.StandardInput.Close()
  $process.WaitForExit()
  $inputStream.Dispose()
  if($process.ExitCode){throw "Falha em $text"}
 }
}
$speaker.Dispose()
