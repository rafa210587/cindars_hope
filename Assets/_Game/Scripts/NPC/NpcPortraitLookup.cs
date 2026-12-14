using System.Collections.Generic;
using UnityEngine;

namespace CindarsHope.NPC
{
    public static class NpcPortraitLookup
    {
        public static readonly IReadOnlyDictionary<string, string> NpcArtFolder = new Dictionary<string,string>()
        {
            { "npc_brumdar",  "brumdar_ferro_quieto"  },
            { "npc_dagna",    "dagna_rocha_morna"      },
            { "npc_nimble",   "nimble_galhobaixo"      },
            { "npc_pip",      "pip_semente_solta"      },
            { "npc_ozzra",    "ozzra_fumacazul"        },
            { "npc_renko",    "renko_tres_sorrisos"    },
            { "npc_gruta",    "gruta_panela_funda"     },
            { "npc_mara",     "mara_vellum"            },
            { "npc_sylveth",  "sylveth"                },
            { "npc_yael",     "yael_noite_mansa"       },
            { "npc_thalindra","thalindra_veu_de_lua"   },
            { "npc_maelor",   "maelor_cinza"           },
            { "npc_velorin",  "anciao_velorin"         },
            { "npc_gurd",     "gurd_carvalho_torto"    },
            { "npc_hund",     "hund_carvalho_torto"    },
            { "npc_zrix",     "zrix_das_estradas"      },
            { "npc_savra",    "savra_escama_verde"      },
            { "npc_alaric",   "ser_alaric_veyr"        },
            { "npc_mirela",   "mirela_dos_lacos"       },
            { "npc_orlan",    "orlan_pouso_curto"      },
            { "npc_mella",    "mella_forno_quente"     },
            { "npc_eiran",    "eiran_valeclaro"        },
            { "npc_liora",    "liora_canta_rio"        },
            { "npc_sael",     "sael_mare_quieta"       },
            { "npc_hess",     "hess_couro_fundo"       },
            { "npc_tibbet",   "tibbet_vela_torta"      },
            { "npc_tovin",    "tovin_maos_de_selo"     },
        };
        public static Sprite Neutral(string id) => id!=null && NpcArtFolder.TryGetValue(id,out var folder)
            ? Resources.Load<Sprite>("NpcPortraits/"+folder+"_neutral") : null;
    }
}
