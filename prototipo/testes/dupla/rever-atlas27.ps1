# Pranchas na resolução da grade. Cada dupla usa o mesmo instante do ciclo.
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$dest=New-Item -ItemType Directory -Force prototipo/evidencia/atlas27/revisao
$dirs='L','NE','N','NO','O','SO','S','SE'
$font=[Drawing.Font]::new('Segoe UI',11)
$keys=(Get-Content prototipo/evidencia/atlas27/captura.json -Raw|ConvertFrom-Json).PSObject.Properties.Name
foreach($key in $keys){
 $b=[Drawing.Bitmap]::new(2944,1220)
 $g=[Drawing.Graphics]::FromImage($b)
 $g.Clear([Drawing.Color]::FromArgb(32,51,49))
 $g.DrawString("$key     /     Antes à esquerda    •    Proposta à direita     /     Marcha 4 e 16     •     Trabalho 4, 8, 12 e 20",$font,[Drawing.Brushes]::AntiqueWhite,12,8)
 for($d=0;$d -lt 8;$d++){
  $x=($d%4)*736
  $y=44+[math]::Floor($d/4)*586
  $g.DrawString($dirs[$d],$font,[Drawing.Brushes]::White,($x+358),$y)
  $col=0
  foreach($version in '../historico/npcs/antes-atlas27','atlas27'){
   $line=0
   foreach($action in 'andar','oficio'){
    $img=[Drawing.Image]::FromFile((Resolve-Path "prototipo/evidencia/$version/$key-$action-$d.png"))
    $frames=if($action -eq 'andar'){4,16}else{4,8,12,20}
    foreach($f in $frames){
     $row=[math]::Floor($line/2)
     $left=$x+($line%2)*368+$col*184
     $top=$y+24+$row*184
     $g.DrawImage($img,[Drawing.Rectangle]::new($left,$top,184,184),(224*($f%12)+20),(224*[math]::Floor($f/12)+20),184,184,[Drawing.GraphicsUnit]::Pixel)
     $line++
    }
    $img.Dispose()
   }
   $col++
  }
 }
 $b.Save((Join-Path $dest.FullName "$key.png"),[Drawing.Imaging.ImageFormat]::Png)
 $g.Dispose();$b.Dispose()
}
$font.Dispose()
