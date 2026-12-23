# Pranchas de inspeção. Só recorta quadros já gravados, sem reamostragem.
param([switch]$Efeitos,[switch]$CiclosFinais,[int]$Inicio=0,[int]$Ate=30)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$root=(Resolve-Path .).Path
$out=New-Item -ItemType Directory -Force Library/RevisaoPorte
$keys=(Get-Content prototipo/evidencia/elenco-campo/captura.json -Raw|ConvertFrom-Json).PSObject.Properties.Name
function Copy-FrameRegion($file,$x,$y,$w,$h,$destX,$destY){
 $image=[Drawing.Image]::FromFile((Join-Path $root $file))
 try{$g.DrawImage($image,[Drawing.Rectangle]::new($destX,$destY,$w,$h),$x,$y,$w,$h,[Drawing.GraphicsUnit]::Pixel)}
 finally{$image.Dispose()}
}
if($Efeitos){
 $cycles=if($CiclosFinais){'Library/CiclosFinais30'}else{'Library/CiclosPorte'}
 $peaks=Get-Content "$cycles/selecionados.json" -Raw | ConvertFrom-Json -AsHashtable
}
for($n=$Inicio;$n -lt $Ate;$n+=5){
 $pitch=if($Efeitos){208}else{560}
 $width=if($Efeitos){1600}else{1600}
 $bmp=[Drawing.Bitmap]::new($width,5*$pitch)
 $g=[Drawing.Graphics]::FromImage($bmp)
 $g.Clear([Drawing.Color]::FromArgb(18,32,37))
 for($r=0;$r -lt 5;$r++){
  $key=$keys[$n+$r]
  $y=$pitch*$r
  $g.DrawString("$key    L    NE    N    NO    O    SO    S    SE",[Drawing.SystemFonts]::DefaultFont,[Drawing.Brushes]::White,2,$y)
  $y+=16
  for($d=0;$d -lt 8;$d++){
   if($Efeitos){
    $p=$peaks[$key][$d]
    $file="$cycles/$key/$($p.id)-$d-$($p.sheet).png"
    Copy-FrameRegion $file (200+400*($p.frame%4)) (192*[math]::Floor(($p.frame%32)/4)) 200 192 ($d*200) $y
    $g.DrawString("$($p.id) $($p.ms)ms",[Drawing.SystemFonts]::DefaultFont,[Drawing.Brushes]::White,($d*200),$y)
    continue
   }
   $x=$d*200+8
   Copy-FrameRegion "prototipo/evidencia/elenco-campo/$key-andar-$d.png" (224*4+20) 20 184 184 $x $y
   Copy-FrameRegion "prototipo/evidencia/elenco-campo/$key-oficio-$d.png" 20 244 184 184 $x ($y+184)
   $wide=$key -notin 'npc_gurd','npc_sael','npc_brumdar'
   $w=if($wide){256}else{192}
   $h=if($wide){240}else{176}
   Copy-FrameRegion "Library/ElencoRig/$key/tira-2.png" (4*$w+$w*($d%4)+($w-192)/2) (2*$h+$h*[math]::Floor($d/4)+($h-176)/2) 192 176 ($x-4) ($y+368)
  }
 }
 $tag=if($Efeitos){'efeitos'}else{'poses'}
 $bmp.Save((Join-Path $out.FullName "$tag-$n.png"),[Drawing.Imaging.ImageFormat]::Png)
 $g.Dispose();$bmp.Dispose()
}

# Um cartão por NPC, na escala da captura, para consulta direta na galeria.
if($Efeitos){
 $dest=New-Item -ItemType Directory -Force prototipo/evidencia/elenco-campo/revisao
 $title=[Drawing.Font]::new('Segoe UI',16,[Drawing.FontStyle]::Bold)
 $label=[Drawing.Font]::new('Segoe UI',11)
 $ink=[Drawing.Brushes]::AntiqueWhite
 $names=Get-Content prototipo/evidencia/elenco-rig/elenco.js -Raw
 $names=($names.Substring($names.IndexOf('[')).Trim().TrimEnd(';')|ConvertFrom-Json)
 $dirs='L','NE','N','NO','O','SO','S','SE'
 for($n=$Inicio;$n -lt $Ate;$n+=5){
  for($r=0;$r -lt 5;$r++){
   $key=$keys[$n+$r]
   $person=$names|Where-Object key -eq $key
   $bmp=[Drawing.Bitmap]::new(1616,960)
   $g=[Drawing.Graphics]::FromImage($bmp)
   $g.Clear([Drawing.Color]::FromArgb(15,27,32))
   $g.DrawString($person.name,$title,[Drawing.Brushes]::Wheat,16,10)
   $g.DrawString('VAALARA    /    REVISÃO VISUAL    •    8 DIREÇÕES',$label,$ink,1210,18)
   $g.DrawString('Marcha    ·    quadro 4',$label,$ink,16,54)
   $g.DrawString('Ofício    ·    quadro 12',$label,$ink,16,280)
   $g.DrawString('Equipamento original    ·    quadro 19',$label,$ink,16,508)
   $g.DrawString('Habilidades    ·    amostra de maior alteração sobre o aliado em cada direção',$label,$ink,16,718)
   $src="Library/RevisaoPorte/poses-$n.png"
   Copy-FrameRegion $src 0 (560*$r+16) 1600 184 8 84
   Copy-FrameRegion $src 0 (560*$r+200) 1600 184 8 312
   Copy-FrameRegion $src 0 (560*$r+384) 1600 176 8 536
   Copy-FrameRegion "Library/RevisaoPorte/efeitos-$n.png" 0 (208*$r+16) 1600 192 8 750
   for($i=0;$i -lt 8;$i++){
    foreach($y in 84,312,536){
     $g.FillRectangle([Drawing.Brushes]::Black,($i*200+16),$y,32,22)
     $g.DrawString($dirs[$i],$label,$ink,($i*200+19),$y)
    }
   }
   $bmp.Save((Join-Path $dest.FullName "$key.png"),[Drawing.Imaging.ImageFormat]::Png)
   $g.Dispose();$bmp.Dispose()
  }
 }
 $title.Dispose();$label.Dispose()
}
