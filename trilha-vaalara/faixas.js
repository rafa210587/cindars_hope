const faixas=[
  {
    "group": "Fazenda",
    "title": "Orvalho na varanda · Primavera",
    "id": "farm0",
    "bpm": 82,
    "file": "01-farm0.ogg",
    "seconds": 46.82928125
  },
  {
    "group": "Fazenda",
    "title": "Orvalho na varanda · Verão",
    "id": "farm1",
    "bpm": 96,
    "file": "02-farm1.ogg",
    "seconds": 40
  },
  {
    "group": "Fazenda",
    "title": "Orvalho na varanda · Outono",
    "id": "farm2",
    "bpm": 74,
    "file": "03-farm2.ogg",
    "seconds": 51.89190625
  },
  {
    "group": "Fazenda",
    "title": "Orvalho na varanda · Inverno",
    "id": "farm3",
    "bpm": 64,
    "file": "04-farm3.ogg",
    "seconds": 60
  },
  {
    "group": "Cidade",
    "title": "A feira dos sinos · Primavera",
    "id": "town0",
    "bpm": 108,
    "file": "05-town0.ogg",
    "seconds": 26.66665625
  },
  {
    "group": "Cidade",
    "title": "A feira dos sinos · Verão",
    "id": "town1",
    "bpm": 124,
    "file": "06-town1.ogg",
    "seconds": 23.2258125
  },
  {
    "group": "Cidade",
    "title": "A feira dos sinos · Outono",
    "id": "town2",
    "bpm": 94,
    "file": "07-town2.ogg",
    "seconds": 30.6383125
  },
  {
    "group": "Cidade",
    "title": "A feira dos sinos · Inverno",
    "id": "town3",
    "bpm": 82,
    "file": "08-town3.ogg",
    "seconds": 35.1219375
  },
  {
    "group": "Caverna",
    "title": "Gotas de cobre",
    "id": "biome_stone_cavern",
    "bpm": 68,
    "file": "09-biome_stone_cavern.ogg",
    "seconds": 56.47059375
  },
  {
    "group": "Caverna",
    "title": "Jardim sem sol",
    "id": "biome_forest",
    "bpm": 89,
    "file": "10-biome_forest.ogg",
    "seconds": 32.3595625
  },
  {
    "group": "Caverna",
    "title": "Lago suspenso",
    "id": "biome_ice",
    "bpm": 72,
    "file": "11-biome_ice.ogg",
    "seconds": 66.66665625
  },
  {
    "group": "Caverna",
    "title": "Fornalha viva",
    "id": "biome_fire",
    "bpm": 106,
    "file": "12-biome_fire.ogg",
    "seconds": 36.22640625
  },
  {
    "group": "Caverna",
    "title": "O nome na pedra",
    "id": "biome_ruins",
    "bpm": 78,
    "file": "13-biome_ruins.ogg",
    "seconds": 36.9230625
  },
  {
    "group": "Caverna",
    "title": "Abaixo do eco",
    "id": "biome_abyss",
    "bpm": 59,
    "file": "14-biome_abyss.ogg",
    "seconds": 65.08475
  },
  {
    "group": "Caverna",
    "title": "Pulso partido",
    "id": "biome_core",
    "bpm": 98,
    "file": "15-biome_core.ogg",
    "seconds": 48.97959375
  },
  {
    "group": "Caverna",
    "title": "O último limiar",
    "id": "biome_final",
    "bpm": 76,
    "file": "16-biome_final.ogg",
    "seconds": 50.5263125
  },
  {
    "group": "Noite",
    "title": "Algo entre as cercas",
    "id": "night",
    "bpm": 114,
    "file": "17-night.ogg",
    "seconds": 33.68421875
  },
  {
    "group": "Chefes",
    "title": "Coroa em queda",
    "id": "enemy_meteor_ooze_king",
    "bpm": 136,
    "file": "18-enemy_meteor_ooze_king.ogg",
    "seconds": 28.23528125
  },
  {
    "group": "Chefes",
    "title": "Mil patas",
    "id": "enemy_cave_mite_queen",
    "bpm": 162,
    "file": "19-enemy_cave_mite_queen.ogg",
    "seconds": 17.77778125
  },
  {
    "group": "Chefes",
    "title": "Valsa dos esporos",
    "id": "enemy_fungal_patriarch",
    "bpm": 128,
    "file": "20-enemy_fungal_patriarch.ogg",
    "seconds": 22.5
  },
  {
    "group": "Chefes",
    "title": "O peso do inverno",
    "id": "enemy_rimelock_colossus",
    "bpm": 110,
    "file": "21-enemy_rimelock_colossus.ogg",
    "seconds": 34.90909375
  },
  {
    "group": "Chefes",
    "title": "Rastro de brasa",
    "id": "enemy_cindershard_wyrm",
    "bpm": 158,
    "file": "22-enemy_cindershard_wyrm.ogg",
    "seconds": 24.3038125
  },
  {
    "group": "Chefes",
    "title": "Engrenagens de osso",
    "id": "enemy_gravedelver_artificer_lord",
    "bpm": 148,
    "file": "23-enemy_gravedelver_artificer_lord.ogg",
    "seconds": 32.4324375
  },
  {
    "group": "Chefes",
    "title": "Tributo ao abismo",
    "id": "enemy_abyssal_gatekeeper",
    "bpm": 122,
    "file": "24-enemy_abyssal_gatekeeper.ogg",
    "seconds": 39.34425
  },
  {
    "group": "Chefes",
    "title": "A boca do vazio",
    "id": "enemy_void_herald",
    "bpm": 144,
    "file": "25-enemy_void_herald.ogg",
    "seconds": 26.66665625
  },
  {
    "group": "Chefes",
    "title": "Escamas de bronze",
    "id": "enemy_draconic_guardian",
    "bpm": 152,
    "file": "26-enemy_draconic_guardian.ogg",
    "seconds": 18.947375
  },
  {
    "group": "Chefes",
    "title": "Céu ancestral",
    "id": "enemy_draconic_elder",
    "bpm": 132,
    "file": "27-enemy_draconic_elder.ogg",
    "seconds": 29.09090625
  },
  {
    "group": "Chefes",
    "title": "O arco de Vel-Karaum",
    "id": "boss_vel_karaum",
    "bpm": 154,
    "file": "28-boss_vel_karaum.ogg",
    "seconds": 31.16884375
  },
  {
    "group": "Chefes",
    "title": "Páginas arrancadas",
    "id": "boss_archivist_of_silence",
    "bpm": 126,
    "file": "29-boss_archivist_of_silence.ogg",
    "seconds": 30.4761875
  },
  {
    "group": "Chefes",
    "title": "Lembrança quebrada",
    "id": "boss_cindrathel",
    "bpm": 150,
    "file": "30-boss_cindrathel.ogg",
    "seconds": 19.2
  },
  {
    "group": "Chefes",
    "title": "A aurora soterrada",
    "id": "boss_ithryndor",
    "bpm": 160,
    "file": "31-boss_ithryndor.ogg",
    "seconds": 24
  }
]