using System.Collections.Generic;
using CindarsHope.Cave.Runtime;
using CindarsHope.Core;
using CindarsHope.Core.Bootstrap;
using CindarsHope.Core.Data;
using CindarsHope.Core.Time;
using CindarsHope.Craft;
using CindarsHope.Craft.Data;
using CindarsHope.Economy;
using CindarsHope.Editor.Art;
using CindarsHope.Enemy;
using CindarsHope.Equipment;
using CindarsHope.Farm;
using CindarsHope.Farm.Animals;
using CindarsHope.Farm.Data;
using CindarsHope.Farm.Integration;
// CindarsHope.Farm.Lots removido em 2026-06-26: geracao de lotes fable_41 na cena eliminada (spec_farm_scene_relayout_v4).
// FarmLotService / FarmLotsSectionProvider / FarmLotCatalog permanecem como sistemas de save/runtime.
using CindarsHope.Farm.Runtime;
using CindarsHope.Farm.Scene;
using CindarsHope.Inventory;
using CindarsHope.Inventory.Data;
using CindarsHope.Interaction;
using CindarsHope.Player;
using CindarsHope.Player.Data;
using CindarsHope.Player.Progression;
using CindarsHope.Save;
using CindarsHope.SceneManagement;
using CindarsHope.Skills;
using CindarsHope.UI;
using CindarsHope.UI.Crafting;
using CindarsHope.World;
using CindarsHope.World.Scenes;
using CindarsHope.World.Data;
using CindarsHope.World.Scale;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using CindarsHope.UI.Hotbar;
using CindarsHope.UI.Modal;
using CindarsHope.UI.Routing;
using CindarsHope.Editor.Validation;
using CindarsHope.Editor.ScaleSystem;
using CindarsHope.NPC;

namespace CindarsHope.Editor.SceneCreation
{
    public static class CreateMvpFarmScene
    {
        private const string ScenePath = "Assets/_Game/Scenes/FarmScene.unity";
        private const string PlayerDataPath = "Assets/_Game/Data/Config/PlayerData.asset";
        private const string ItemDatabasePath = "Assets/_Game/Data/Registries/ItemDatabase.asset";
        private const string SeedDatabasePath = "Assets/_Game/Data/Registries/SeedDatabase.asset";
        private const string RecipeDatabasePath = "Assets/_Game/Data/Registries/RecipeDatabase.asset";
        private const string TreeDataPath = "Assets/_Game/Data/World/Trees/Tree_Basic.asset";
        private const string GameScaleConfigPath = "Assets/_Game/Data/Config/GameScaleConfig.asset";
        private const string BuiltinSpritePath = "UI/Skin/UISprite.psd";
        private const string WeaponDatabasePath = "Assets/_Game/Data/Combat/WeaponDatabase.asset";
        private const string SpellDatabasePath = "Assets/_Game/Data/Combat/SpellDatabase.asset";
        private const string StatusEffectDatabasePath = "Assets/_Game/Data/Combat/StatusEffectDatabase.asset";
        private const int FarmGrassBaseWeight = 85;
        private const int FarmGrassFlowerWeight = 10;
        private const int FarmGrassPebbleWeight = 5;
        private const float ShippingBinVisualTargetHeight = 2.55f;

        public static void CreateSceneFromMenu()
        {
            if (EditorApplication.isPlayingOrWillChangePlaymode)
            {
                Debug.LogWarning("Cannot create MVP FarmScene during Play Mode. Exit Play Mode and run this menu again.");
                return;
            }
            CreateScene();
        }

        public static void CreateScene()
        {
            EnsureFolder("Assets/_Game", "Scenes");

            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            scene.name = "FarmScene";

            var bootstrap = CreateBootstrap();
            var inventoryManager = bootstrap.GetComponent<InventoryManager>();
            var playerManager = bootstrap.GetComponent<PlayerManager>();
            var timeManager = bootstrap.GetComponent<TimeManager>();
            var hungerManager = bootstrap.GetComponent<HungerManager>();
            var saveManager = bootstrap.GetComponent<SaveManager>();
            var craftingRuntime = bootstrap.GetComponent<CraftingRuntime>();
            var modalManager = bootstrap.GetComponent<ModalManager>();
            var playerTransform = CreatePlayer();
            CreateFarmSpawnPoints(playerTransform);
            // Camera background is the uniform white playfield; do not create a giant
            // ground sprite because it reads as a horizon/central rectangle in MVP art.
            var farmPlotRegistry = CreateFarmPlots(inventoryManager, bootstrap.GetComponent<StaminaManager>());
            CreateRainIrrigation(farmPlotRegistry);
            // v5 (spec_farm_scene_relayout_v4 §15.3 item 2): casa WALK-IN reusando padrao da cidade.
            // Bed + BedLetter + FarmHouseChest ficam DENTRO do interior percorrivel.
            // CreateFarmBed / CreateBedLetter / CreateFarmHouseChest soltos REMOVIDOS — criados dentro da casa.
            CreateFarmWalkInHouse();
            CreateFonteAnya(bootstrap);
            var treeRegistry = CreateTrees(inventoryManager);
            CreateFarmPerimeterTreeline(
                AssetDatabase.LoadAssetAtPath<TreeDataSO>(TreeDataPath), inventoryManager);
            var itemPickupRegistry = CreateItemPickups(inventoryManager);
            var craftingModal = CreateCraftingUi(craftingRuntime, modalManager);
            CreateCraftingStations(craftingRuntime, craftingModal);
            CreateFarmPortals();
            CreateFishingSpot(inventoryManager, playerTransform);
            CreateFarmSceneFoundationZones();
            CreateFarmGroundTexture();  // chao base texturizado (grama tiled) atras de tudo — antes so cinza
            CreateCaveEntrance();
            CreateZrixContractBoard(); // fable_51: Zrix's cave-contract board at the cave mouth
            CreateFarmZrixNpc();        // Fase 5: Zrix perambula no bosque NO (NpcController + NpcWanderer)
            CreateExpansionAreaPlaceholders(); // Fase 6: 3 areas de expansao reservadas (Exp_North/West/South)
            CreateFarmResourceInteractables(inventoryManager);
            CreateForagePoints();   // fable_54: forrageio sazonal real (substitui o smoke)
            CreateShippingBin();    // fable_54: caixa de envio overnight
            // fable_41 lotes substituidos pelo Quadro de Evolucoes (decisao 2026-06-26, spec_farm_scene_relayout_v4).
            CreateFarmEvolutionBoard();
            CreateAnimalHousings(inventoryManager);
            CreateProcessingAndGreenhouse(inventoryManager, bootstrap.GetComponent<StaminaManager>());
            CreateSellPoint(inventoryManager, playerManager);
            CreateGameplayInputRouter();
            CreateActiveSkillExecutionController();
            CreateDebugHud(
                playerManager,
                inventoryManager,
                hungerManager,
                playerTransform.GetComponent<InteractionSystem>(),
                timeManager,
                saveManager);
            // Permanent natural collision is materialized with its scenery by the perimeter composer.
            CreateMountainBarrier();    // spec_farm_scene_relayout_v4: montanha (colisao N) + backdrop
            CreateRiverAndBridge();     // spec_farm_scene_relayout_v4: rio (colisao) + ponte andavel
            MaterializeFarmSpatialCollision();
            CreateFarmPathNetworks();   // terreno: caminhos de terra ligando os marcos (visual, sem collider)
            CreateLockedOreNodes();     // spec_farm_scene_relayout_v4: 4 veios de minerio bloqueados
            CreateLandmarkVisualComposition(); // visual-only children under existing functional roots
            CreateFarmDecoration(); // deterministic visual-only clutter after terrain and landmark roots
            FarmSettlementVisualComposer.Create(RequireSceneRoot("FarmDecoration"));
            FarmSettlementPhysicsComposer.Create();
            FarmPerimeterVisualComposer.Create(RequireSceneRoot("FarmDecoration"));
            CreateMainCamera(playerTransform);
            CreateFarmSceneRuntimeBootstrap();
            CreateFarmTillingInputController(playerTransform, bootstrap.GetComponent<EquipmentManager>(),
                bootstrap.GetComponent<StaminaManager>(), bootstrap.GetComponent<TimeManager>());
            CreateSceneRuntimeInstaller(
                farmPlotRegistry,
                treeRegistry,
                itemPickupRegistry,
                playerTransform,
                bootstrap);

            ConfigureBootstrap(bootstrap, playerTransform, farmPlotRegistry, treeRegistry, itemPickupRegistry);

            var ambientReport = FarmAmbientAnimationAuthoring.Apply(scene);
            var captureOutput = System.Environment.GetEnvironmentVariable("CINDARS_FARM_CAPTURE_OUTPUT");
            if (!string.IsNullOrEmpty(captureOutput))
            {
                System.IO.Directory.CreateDirectory(captureOutput);
                System.IO.File.WriteAllText(System.IO.Path.Combine(captureOutput, "ambient-validation.json"),
                    JsonUtility.ToJson(ambientReport, true));
            }

            CindarsHope.Editor.Farm.PrototypeFarmSceneComposer.Apply(scene);
            EditorSceneManager.MarkSceneDirty(scene);
            EditorSceneManager.SaveScene(scene, ScenePath);
            AssetDatabase.Refresh();

            var sceneAsset = AssetDatabase.LoadAssetAtPath<SceneAsset>(ScenePath);
            Selection.activeObject = sceneAsset;
            Debug.Log($"MVP FarmScene created at {ScenePath}.");
        }

        private static GameBootstrap CreateBootstrap()
        {
            var bootstrapObject = new GameObject("_Bootstrap");
            bootstrapObject.transform.position = Vector3.zero;

            var bootstrap = bootstrapObject.AddComponent<GameBootstrap>();
            bootstrapObject.AddComponent<PlayerManager>();
            bootstrapObject.AddComponent<InventoryManager>();
            bootstrapObject.AddComponent<TimeManager>();
            bootstrapObject.AddComponent<SaveManager>();
            bootstrapObject.AddComponent<DayAdvanceInput>();
            bootstrapObject.AddComponent<HungerManager>();
            bootstrapObject.AddComponent<StaminaManager>();
            bootstrapObject.AddComponent<GameTimeManager>();
            bootstrapObject.AddComponent<StatusEffectManager>();
            bootstrapObject.AddComponent<FoodConsumer>();
            bootstrapObject.AddComponent<SaveInput>();
            bootstrapObject.AddComponent<CraftingManager>();
            bootstrapObject.AddComponent<CraftingRuntime>();
            bootstrapObject.AddComponent<ModalManager>();
            bootstrapObject.AddComponent<EconomyManager>();
            bootstrapObject.AddComponent<ShopManager>();
            bootstrapObject.AddComponent<EquipmentManager>();
            bootstrapObject.AddComponent<PlayerProgressionManager>();
            bootstrapObject.AddComponent<SkillTreeManager>();
            bootstrapObject.AddComponent<BestiaryManager>();
            bootstrapObject.AddComponent<ManaManager>();
            bootstrapObject.AddComponent<HotbarDebugInput>();
            return bootstrap;
        }

        private static void ConfigureBootstrap(
            GameBootstrap bootstrap,
            Transform playerTransform,
            FarmPlotRegistry farmPlotRegistry,
            TreeRegistry treeRegistry,
            ItemPickupRegistry itemPickupRegistry)
        {
            var bootstrapObject = bootstrap.gameObject;
            var serializedBootstrap = new SerializedObject(bootstrap);

            SetReference(serializedBootstrap, "_timeManager", bootstrapObject.GetComponent<TimeManager>());
            SetReference(serializedBootstrap, "_saveManager", bootstrapObject.GetComponent<SaveManager>());
            SetReference(serializedBootstrap, "_hungerManager", bootstrapObject.GetComponent<HungerManager>());
            SetReference(serializedBootstrap, "_staminaManager", bootstrapObject.GetComponent<StaminaManager>());
            SetReference(serializedBootstrap, "_gameTimeManager", bootstrapObject.GetComponent<GameTimeManager>());
            SetReference(serializedBootstrap, "_modalManager", bootstrapObject.GetComponent<ModalManager>());
            PlayerNeedsDataInitializer.ConfigureRuntimeManagers(bootstrap, bootstrapObject.GetComponent<TimeManager>(), bootstrapObject.GetComponent<ModalManager>());
            ConfigureDayAdvanceInput(bootstrapObject.GetComponent<DayAdvanceInput>(), bootstrapObject.GetComponent<TimeManager>());
            ConfigureFoodConsumer(bootstrapObject.GetComponent<FoodConsumer>(), bootstrapObject.GetComponent<InventoryManager>(), bootstrapObject.GetComponent<HungerManager>());
            ConfigureSaveManager(
                bootstrapObject.GetComponent<SaveManager>(),
                bootstrapObject.GetComponent<PlayerManager>(),
                bootstrapObject.GetComponent<InventoryManager>(),
                bootstrapObject.GetComponent<HungerManager>(),
                bootstrapObject.GetComponent<TimeManager>(),
                farmPlotRegistry,
                treeRegistry,
                itemPickupRegistry,
                playerTransform,
                bootstrapObject.GetComponent<EquipmentManager>(),
                bootstrapObject.GetComponent<PlayerProgressionManager>(),
                bootstrapObject.GetComponent<CraftingRuntime>(),
                bootstrapObject.GetComponent<SkillTreeManager>(),
                bootstrapObject.GetComponent<ShopManager>(),
                bootstrapObject.GetComponent<BestiaryManager>());
            bootstrapObject.GetComponent<SaveManager>().RebindOptionalRuntimeManagers(
                bootstrapObject.GetComponent<EquipmentManager>(),
                bootstrapObject.GetComponent<PlayerProgressionManager>(),
                bootstrapObject.GetComponent<GameTimeManager>(),
                bootstrapObject.GetComponent<StaminaManager>(),
                bootstrapObject.GetComponent<StatusEffectManager>(),
                bootstrapObject.GetComponent<SkillTreeManager>(),
                bootstrapObject.GetComponent<ShopManager>(),
                bootstrapObject.GetComponent<BestiaryManager>());
            ConfigureSaveInput(bootstrapObject.GetComponent<SaveInput>(), bootstrapObject.GetComponent<SaveManager>());
            ConfigureHotbarDebugInput(
                bootstrapObject.GetComponent<HotbarDebugInput>(),
                bootstrapObject.GetComponent<SaveManager>());
            ConfigureCraftingManager(bootstrapObject.GetComponent<CraftingManager>(), bootstrapObject.GetComponent<InventoryManager>());
            ConfigureCraftingRuntime(bootstrapObject.GetComponent<CraftingRuntime>(), bootstrapObject.GetComponent<InventoryManager>());
            ConfigureEconomyManager(bootstrapObject.GetComponent<EconomyManager>(), bootstrapObject.GetComponent<InventoryManager>(), bootstrapObject.GetComponent<PlayerManager>());

            var playerData = AssetDatabase.LoadAssetAtPath<PlayerDataSO>(PlayerDataPath);
            if (playerData != null)
            {
                SetReference(serializedBootstrap, "_playerData", playerData);
                ConfigureHungerManager(bootstrapObject.GetComponent<HungerManager>(), playerData, bootstrapObject.GetComponent<PlayerManager>(), playerTransform);
            }
            else
            {
                Debug.LogWarning($"PlayerDataSO not found at {PlayerDataPath}. Assign it manually on GameBootstrap.");
                ConfigureHungerManager(bootstrapObject.GetComponent<HungerManager>(), null, bootstrapObject.GetComponent<PlayerManager>(), playerTransform);
            }

            var itemDatabase = AssetDatabase.LoadAssetAtPath<ItemDatabaseSO>(ItemDatabasePath);
            if (itemDatabase != null)
            {
                SetReference(serializedBootstrap, "_itemDatabase", itemDatabase);
                var serializedShop = new SerializedObject(bootstrapObject.GetComponent<ShopManager>());
                SetReference(serializedShop, "_itemDatabase", itemDatabase);
                serializedShop.ApplyModifiedPropertiesWithoutUndo();
                EditorUtility.SetDirty(bootstrapObject.GetComponent<ShopManager>());
            }
            else
            {
                Debug.LogWarning($"ItemDatabaseSO not found at {ItemDatabasePath}. Assign it manually on GameBootstrap.");
            }

            var weaponDatabase = AssetDatabase.LoadAssetAtPath<WeaponDatabaseSO>(WeaponDatabasePath);
            if (weaponDatabase != null)
            {
                SetReference(serializedBootstrap, "_weaponDatabase", weaponDatabase);
            }
            else
            {
                Debug.LogWarning($"WeaponDatabaseSO not found at {WeaponDatabasePath}. Assign it manually on GameBootstrap.");
            }

            var spellDatabase = AssetDatabase.LoadAssetAtPath<SpellDatabaseSO>(SpellDatabasePath);
            if (spellDatabase != null)
            {
                SetReference(serializedBootstrap, "_spellDatabase", spellDatabase);
            }
            else
            {
                Debug.LogWarning($"SpellDatabaseSO not found at {SpellDatabasePath}. Assign it manually on GameBootstrap.");
            }

            var statusEffectDatabase = AssetDatabase.LoadAssetAtPath<StatusEffectDatabaseSO>(StatusEffectDatabasePath);
            if (statusEffectDatabase != null)
            {
                SetReference(serializedBootstrap, "_statusEffectDatabase", statusEffectDatabase);
            }
            else
            {
                Debug.LogWarning($"StatusEffectDatabaseSO not found at {StatusEffectDatabasePath}. Create it or assign it manually on GameBootstrap.");
            }

            SetReference(serializedBootstrap, "_manaManager", bootstrapObject.GetComponent<ManaManager>());

            serializedBootstrap.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(bootstrap);
        }
        private static void ConfigureHotbarDebugInput(HotbarDebugInput hotbarDebugInput, SaveManager saveManager)
        {
            var serializedInput = new SerializedObject(hotbarDebugInput);
            SetReference(serializedInput, "_saveManager", saveManager);
            serializedInput.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(hotbarDebugInput);
        }

        private static void ConfigureSaveManager(
            SaveManager saveManager,
            PlayerManager playerManager,
            InventoryManager inventoryManager,
            HungerManager hungerManager,
            TimeManager timeManager,
            FarmPlotRegistry farmPlotRegistry,
            TreeRegistry treeRegistry,
            ItemPickupRegistry itemPickupRegistry,
            Transform playerTransform,
            EquipmentManager equipmentManager,
            PlayerProgressionManager progressionManager,
            CraftingRuntime craftingRuntime,
            SkillTreeManager skillTreeManager,
            ShopManager shopManager,
            BestiaryManager bestiaryManager)
        {
            var serializedSave = new SerializedObject(saveManager);
            SetReference(serializedSave, "_playerManager", playerManager);
            SetReference(serializedSave, "_inventoryManager", inventoryManager);
            SetReference(serializedSave, "_hungerManager", hungerManager);
            SetReference(serializedSave, "_timeManager", timeManager);
            SetReference(serializedSave, "_farmPlotRegistry", farmPlotRegistry);
            SetReference(serializedSave, "_treeRegistry", treeRegistry);
            SetReference(serializedSave, "_itemPickupRegistry", itemPickupRegistry);
            SetReference(serializedSave, "_playerTransform", playerTransform);
            SetReference(serializedSave, "_equipmentManager", equipmentManager);
            SetReference(serializedSave, "_progressionManager", progressionManager);
            SetReference(serializedSave, "_craftingRuntime", craftingRuntime);
            SetReference(serializedSave, "_skillTreeManager", skillTreeManager);
            SetReference(serializedSave, "_shopManager", shopManager);
            SetReference(serializedSave, "_bestiaryManager", bestiaryManager);
            serializedSave.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(saveManager);
        }

        private static void ConfigureSaveInput(SaveInput saveInput, SaveManager saveManager)
        {
            var serializedInput = new SerializedObject(saveInput);
            SetReference(serializedInput, "_saveManager", saveManager);
            serializedInput.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(saveInput);
        }

        private static void ConfigureHungerManager(HungerManager hungerManager, PlayerDataSO playerData, PlayerManager playerManager, Transform playerTransform)
        {
            var serializedHunger = new SerializedObject(hungerManager);
            SetReference(serializedHunger, "_playerData", playerData);
            SetReference(serializedHunger, "_playerManager", playerManager);
            SetReference(serializedHunger, "_playerTransform", playerTransform);
            serializedHunger.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(hungerManager);
        }

        private static void ConfigureFoodConsumer(FoodConsumer foodConsumer, InventoryManager inventoryManager, HungerManager hungerManager)
        {
            var serializedConsumer = new SerializedObject(foodConsumer);
            SetReference(serializedConsumer, "_inventoryManager", inventoryManager);
            SetReference(serializedConsumer, "_hungerManager", hungerManager);
            SetReference(serializedConsumer, "_staminaManager", foodConsumer.GetComponent<StaminaManager>());
            SetReference(serializedConsumer, "_statusEffectManager", foodConsumer.GetComponent<StatusEffectManager>());
            serializedConsumer.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(foodConsumer);
        }

        private static void ConfigureDayAdvanceInput(DayAdvanceInput dayAdvanceInput, TimeManager timeManager)
        {
            var serializedInput = new SerializedObject(dayAdvanceInput);
            SetReference(serializedInput, "_timeManager", timeManager);
            serializedInput.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(dayAdvanceInput);
        }

        private static void ConfigureCraftingManager(CraftingManager craftingManager, InventoryManager inventoryManager)
        {
            var serializedCrafting = new SerializedObject(craftingManager);
            SetReference(serializedCrafting, "_inventoryManager", inventoryManager);

            var recipeDatabase = AssetDatabase.LoadAssetAtPath<RecipeDatabaseSO>(RecipeDatabasePath);
            if (recipeDatabase != null)
            {
                SetReference(serializedCrafting, "_recipeDatabase", recipeDatabase);
            }
            else
            {
                Debug.LogWarning($"RecipeDatabaseSO not found at {RecipeDatabasePath}. Assign it manually on CraftingManager.");
            }

            serializedCrafting.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(craftingManager);
        }

        private static void ConfigureCraftingRuntime(CraftingRuntime craftingRuntime, InventoryManager inventoryManager)
        {
            var serializedCrafting = new SerializedObject(craftingRuntime);
            SetReference(serializedCrafting, "_inventoryManager", inventoryManager);
            SetReference(serializedCrafting, "_recipeDatabase", AssetDatabase.LoadAssetAtPath<RecipeDatabaseSO>(RecipeDatabasePath));
            SetReference(serializedCrafting, "_staminaManager", craftingRuntime.GetComponent<StaminaManager>());
            serializedCrafting.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(craftingRuntime);
        }

        private static void ConfigureEconomyManager(EconomyManager economyManager, InventoryManager inventoryManager, PlayerManager playerManager)
        {
            var serializedEconomy = new SerializedObject(economyManager);
            SetReference(serializedEconomy, "_inventoryManager", inventoryManager);
            SetReference(serializedEconomy, "_playerManager", playerManager);
            serializedEconomy.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(economyManager);
        }

        private static Transform CreatePlayer()
        {
            var player = new GameObject("Player");
            // Door occupancy and roof reveal identify the physical actor by the built-in Player tag.
            player.tag = "Player";
            player.transform.position = Vector3.zero;
            // spec_codex_13: layer de gameplay para queries de combate (ContactFilter2D).
            CindarsHope.Editor.Physics.GenerateGameplayPhysicsLayers.TryAssignLayer(
                player, CindarsHope.Editor.Physics.GenerateGameplayPhysicsLayers.Player);
            // Size from the authored Player scale profile (VisualScale 2.0), not a hardcoded localScale —
            // keeps player/NPC/world sizing in one data source. Falls back if the profile asset is absent.
            if (!ScaleProfileLibrary.AttachApplicator(player, EntityScaleCategory.Player))
            {
                player.transform.localScale = new Vector3(1f, 1.5f, 1f);
            }

            // Escala visual do player com sprites pixel art a 128 PPU (~0.5625u/altura).
            // Valor afinavel: 1.3f resulta em ~0.73 unidade de altura na cena.
            const float PlayerVisualScale = 1.3f;

            var spriteRenderer = player.AddComponent<SpriteRenderer>();
            var walkDownFrame1 = Resources.Load<Sprite>("PlayerSprites/walk/down/walk_down_01");
            if (walkDownFrame1 != null)
            {
                spriteRenderer.sprite = walkDownFrame1;
            }
            else
            {
                spriteRenderer.sprite = GetBuiltinSprite();
                Debug.LogWarning("[PlayerWalkAnimator] Farm: Resources/PlayerSprites/walk/down/walk_down_01 nao encontrado. " +
                                 "Usando sprite builtin como fallback. Reimporte os sprites do player.");
            }
            spriteRenderer.color = Color.white;
            spriteRenderer.sortingOrder = 0;
            spriteRenderer.spriteSortPoint = SpriteSortPoint.Pivot;
            TrySetSortingLayer(spriteRenderer, "World", 0);

            var rigidbody = player.AddComponent<Rigidbody2D>();
            rigidbody.bodyType = RigidbodyType2D.Dynamic;
            rigidbody.gravityScale = 0f;
            rigidbody.collisionDetectionMode = CollisionDetectionMode2D.Continuous;
            rigidbody.constraints = RigidbodyConstraints2D.FreezeRotation;

            var collider = player.AddComponent<BoxCollider2D>();
            FitBoxColliderToOpaqueSprite(collider, spriteRenderer);

            var playerController = player.AddComponent<PlayerController>();
            ConfigurePlayerController(playerController, rigidbody);

            player.AddComponent<CindarsHope.Player.PlayerWalkAnimator>();

            // Sobrescreve a escala definida pelo ScaleProfileLibrary para adequar o sprite pixel art.
            player.transform.localScale = new Vector3(PlayerVisualScale, PlayerVisualScale, 1f);

            var interactionSystem = player.AddComponent<InteractionSystem>();
            var interactionTrigger = CreateInteractionTrigger(player.transform, interactionSystem);
            ConfigureInteractionSystem(interactionSystem, interactionTrigger);

            // SPEC_04: PlayerAttackController is the authoritative attack handler and includes spell casting.
            // Legacy PlayerSpellCaster and FireballItemBridge are no longer added here.
            // They are preserved in-codebase for fallback but marked as QUARANTINED.
            var attackController = player.AddComponent<CindarsHope.Combat.PlayerAttackController>();
            var serializedAttack = new SerializedObject(attackController);
            SetReference(serializedAttack, "_playerController", playerController);
            serializedAttack.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(attackController);

            // WAVE_INTEGRATION_11: Add Dash (Space+direction) and Dodge (double-tap) controllers.
            // These are movement abilities; they do NOT occupy active skill slots.
            // Design: COMBAT_CORE_DIRECTION.md §13 (Dash: 3.5 tiles, 40 Stamina) and §14 (Dodge: 1.5 tiles, 40 Stamina).
            var dashController = player.AddComponent<CindarsHope.Player.Movement.PlayerDashController>();
            var serializedDash = new SerializedObject(dashController);
            // PlayerDashController has no _rigidbody field; it self-resolves
            // _displacementResolver/_staminaManager in Start(). Only wire _playerController here.
            SetReference(serializedDash, "_playerController", playerController);
            serializedDash.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(dashController);

            var movementAbilityController = player.AddComponent<CindarsHope.Player.Movement.PlayerMovementAbilityController>();
            var serializedMovAbility = new SerializedObject(movementAbilityController);
            SetReference(serializedMovAbility, "_rigidbody", rigidbody);
            SetReference(serializedMovAbility, "_playerController", playerController);
            serializedMovAbility.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(movementAbilityController);

            return player.transform;
        }

        private static CircleCollider2D CreateInteractionTrigger(Transform parent, InteractionSystem interactionSystem)
        {
            var triggerObject = new GameObject("InteractionTrigger");
            triggerObject.transform.SetParent(parent);
            triggerObject.transform.localPosition = Vector3.zero;
            triggerObject.transform.localRotation = Quaternion.identity;
            triggerObject.transform.localScale = Vector3.one;

            var trigger = triggerObject.AddComponent<CircleCollider2D>();
            trigger.isTrigger = true;
            trigger.radius = 0.55f;

            var relay = triggerObject.AddComponent<InteractionTriggerRelay>();
            relay.Configure(interactionSystem);

            return trigger;
        }

        private static void ConfigurePlayerController(PlayerController playerController, Rigidbody2D rigidbody)
        {
            var serializedController = new SerializedObject(playerController);
            SetReference(serializedController, "_rigidbody", rigidbody);

            var playerData = AssetDatabase.LoadAssetAtPath<PlayerDataSO>(PlayerDataPath);
            if (playerData != null)
            {
                SetReference(serializedController, "_playerData", playerData);
            }
            else
            {
                Debug.LogWarning($"PlayerDataSO not found at {PlayerDataPath}. Assign it manually on PlayerController.");
            }

            serializedController.ApplyModifiedPropertiesWithoutUndo();
            PlayerNeedsDataInitializer.ConfigurePlayerController(playerController);
            EditorUtility.SetDirty(playerController);
        }

        private static void ConfigureInteractionSystem(InteractionSystem interactionSystem, Collider2D interactionTrigger)
        {
            var serializedInteraction = new SerializedObject(interactionSystem);
            SetReference(serializedInteraction, "_interactionTrigger", interactionTrigger);
            serializedInteraction.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(interactionSystem);
        }

        private static void CreateFarmSpawnPoints(Transform playerTransform)
        {
            var parent = new GameObject("SpawnPoints");
            parent.transform.position = Vector3.zero;

            // v7 spawn anchors — IDs mantidos (spec_farm_scene_relayout_v4 §15.5 v7).
            // Farm arrivals use canonical layout anchors, including the exterior cave return.
            var defaultSpawn = CreateSceneSpawnPoint(parent.transform, "farm_default", new Vector3(16f, 3f, 0f));
            var fromTownSpawn = CreateSceneSpawnPoint(parent.transform, "farm_from_town", new Vector3(FarmLevel1LayoutContract.SpawnFromTownX, FarmLevel1LayoutContract.SpawnFromTownY, 0f));
            var fromCaveSpawn = CreateSceneSpawnPoint(parent.transform, "farm_from_cave", new Vector3(FarmLevel1LayoutContract.SpawnFromCaveX, FarmLevel1LayoutContract.SpawnFromCaveY, 0f));

            var installer = parent.AddComponent<SceneSpawnInstaller>();
            var serializedInstaller = new SerializedObject(installer);
            SetReference(serializedInstaller, "_playerTransform", playerTransform);
            serializedInstaller.FindProperty("_spawnPoints").arraySize = 3;
            serializedInstaller.FindProperty("_spawnPoints").GetArrayElementAtIndex(0).objectReferenceValue = defaultSpawn;
            serializedInstaller.FindProperty("_spawnPoints").GetArrayElementAtIndex(1).objectReferenceValue = fromTownSpawn;
            serializedInstaller.FindProperty("_spawnPoints").GetArrayElementAtIndex(2).objectReferenceValue = fromCaveSpawn;
            serializedInstaller.FindProperty("_defaultSpawnId").stringValue = "farm_default";
            serializedInstaller.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(installer);
        }

        private static SceneSpawnPoint CreateSceneSpawnPoint(Transform parent, string spawnId, Vector3 position)
        {
            var spawnObject = new GameObject($"Spawn_{spawnId}");
            spawnObject.transform.SetParent(parent);
            spawnObject.transform.position = position;

            var spawnPoint = spawnObject.AddComponent<SceneSpawnPoint>();

            var serializedSpawn = new SerializedObject(spawnPoint);
            var spawnIdProperty = serializedSpawn.FindProperty("_spawnId");
            if (spawnIdProperty != null)
            {
                spawnIdProperty.stringValue = spawnId;
                serializedSpawn.ApplyModifiedPropertiesWithoutUndo();
            }
            else
            {
                Debug.LogWarning($"CreateSceneSpawnPoint: Could not find _spawnId property on {spawnPoint.GetType().Name}. Using reflection fallback.", spawnPoint);
                var field = spawnPoint.GetType().GetField("_spawnId", System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance);
                if (field != null)
                {
                    field.SetValue(spawnPoint, spawnId);
                }
            }

            EditorUtility.SetDirty(spawnPoint);
            return spawnPoint;
        }

        private static void CreateFarmPortals()
        {
            var portals = new GameObject("Portals");
            portals.transform.position = Vector3.zero;

            // v7: portal na extrema direita, borda leste (spec_farm_scene_relayout_v4 §15.5 v7).
            // Coord 64x44: (31, -1).
            CreateScenePortal(
                portals.transform,
                "Portal_Farm_To_Town",
                new Vector3(FarmLevel1LayoutContract.CityExitX, FarmLevel1LayoutContract.CityExitY, 0f),
                new Color(0.29f, 0.43f, 0.67f),
                "TownScene",
                "Assets/_Game/Scenes/TownScene.unity",
                "town_from_farm",
                "Ir para Cindar's Hope");

            // Cave access moved to CaveEntranceInteractable (CreateCaveEntrance), which
            // routes through SceneTransitionRouter with run-state validation (WAVE16).
        }

        private static void CreateScenePortal(
            Transform parent,
            string name,
            Vector3 position,
            Color color,
            string targetSceneName,
            string targetScenePath,
            string targetSpawnId,
            string interactionPrompt)
        {
            var portalObject = new GameObject(name);
            portalObject.transform.SetParent(parent);
            portalObject.transform.position = position;
            // The measured boundary fence is the visible gate. Keep the interaction root unscaled;
            // a generic colored portal rectangle would conceal the physical support and road.
            portalObject.transform.localScale = Vector3.one;
            var region = FarmEntrancePhysicsContract.TownInteractionTrigger;
            var collider = portalObject.AddComponent<BoxCollider2D>();
            collider.isTrigger = true;
            collider.offset = region.Center - (Vector2)position;
            collider.size = region.Size;

            var portal = portalObject.AddComponent<ScenePortal>();
            var serializedPortal = new SerializedObject(portal);
            serializedPortal.FindProperty("_targetSceneName").stringValue = targetSceneName;
            serializedPortal.FindProperty("_targetScenePath").stringValue = targetScenePath;
            serializedPortal.FindProperty("_targetSpawnId").stringValue = targetSpawnId;
            serializedPortal.FindProperty("_interactionPrompt").stringValue = interactionPrompt;
            serializedPortal.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(portal);
        }

        private static void CreateDebugInteractable()
        {
            var debugInteractableObject = new GameObject("DebugInteractable");
            debugInteractableObject.transform.position = new Vector3(2f, 0f, 0f);
            debugInteractableObject.transform.localScale = new Vector3(0.75f, 0.75f, 1f);

            var spriteRenderer = debugInteractableObject.AddComponent<SpriteRenderer>();
            spriteRenderer.sprite = GetBuiltinSprite();
            spriteRenderer.color = new Color(0.95f, 0.82f, 0.22f);
            spriteRenderer.sortingOrder = 0;
            spriteRenderer.spriteSortPoint = SpriteSortPoint.Pivot;
            TrySetSortingLayer(spriteRenderer, "World", spriteRenderer.sortingOrder);

            if (spriteRenderer.sprite == null)
            {
                Debug.LogWarning("DebugInteractable placeholder SpriteRenderer was created without a sprite. Replace it with a future placeholder sprite if needed.");
            }

            var collider = debugInteractableObject.AddComponent<BoxCollider2D>();
            collider.isTrigger = true;
            collider.size = Vector2.one;

            debugInteractableObject.AddComponent<DebugInteractable>();
        }

        private static void CreateSellPoint(InventoryManager inventoryManager, PlayerManager playerManager)
        {
            var sellPointObject = new GameObject("SellPoint");
            // v7: homestead leste (spec_farm_scene_relayout_v4 §15.5 v7).
            // Coord 64x44: (24, 5).
            sellPointObject.transform.position = new Vector3(FarmLevel1LayoutContract.SellPointStartX, FarmLevel1LayoutContract.SellPointStartY, 0f);
            if (!ScaleProfileLibrary.AttachApplicator(sellPointObject, EntityScaleCategory.FarmObject))
            {
                sellPointObject.transform.localScale = new Vector3(0.9f, 0.9f, 1f);
            }

            // TODO arte: banca de venda / sell point (sem match na biblioteca de mundo atual).
            var spriteRenderer = sellPointObject.AddComponent<SpriteRenderer>();
            spriteRenderer.sprite = GetBuiltinSprite();
            spriteRenderer.enabled = false;
            var stall = CreateVisualRoot(sellPointObject.transform, "Visual_SalesCounter", Vector3.zero);
            var stallSprite = WorldSpriteLibrary.Prop("stall_keyart_v4");
            var stallRenderer = stall.gameObject.AddComponent<SpriteRenderer>();
            stallRenderer.sprite = stallSprite;
            stallRenderer.spriteSortPoint = SpriteSortPoint.Pivot;
            TrySetSortingLayer(stallRenderer, "World", 0);
            ApplyKnownOpaqueHeightScale(stall, stallSprite, 2.6f, 48f / 75f);
            AlignSpriteSupport(stall, stallSprite, sellPointObject.transform.position, new Vector2(37f, 16f));
            CreateContractSolidBase(sellPointObject.transform, "SolidCounter", FarmSettlementPhysicsContract.SalesCounter);
            spriteRenderer.sortingOrder = 0;
            spriteRenderer.spriteSortPoint = SpriteSortPoint.Pivot;
            TrySetSortingLayer(spriteRenderer, "World", spriteRenderer.sortingOrder);

            if (spriteRenderer.sprite == null)
            {
                Debug.LogWarning("SellPoint placeholder SpriteRenderer was created without a sprite. Replace it with economy art in a future art PR.");
            }

            var collider = sellPointObject.AddComponent<BoxCollider2D>();
            collider.isTrigger = true;
            collider.size = Vector2.one;

            var sellPoint = sellPointObject.AddComponent<SellPoint>();
            var serializedSellPoint = new SerializedObject(sellPoint);
            SetReference(serializedSellPoint, "_inventoryManager", inventoryManager);
            SetReference(serializedSellPoint, "_playerManager", playerManager);
            serializedSellPoint.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(sellPoint);
        }

        private static void CreateSeedShopPoint(InventoryManager inventoryManager, PlayerManager playerManager)
        {
            var shopObject = new GameObject("SeedShopPoint");
            shopObject.transform.position = new Vector3(-4.75f, -3.25f, 0f);
            shopObject.transform.localScale = new Vector3(0.9f, 0.9f, 1f);

            var spriteRenderer = shopObject.AddComponent<SpriteRenderer>();
            spriteRenderer.sprite = GetBuiltinSprite();
            spriteRenderer.color = new Color(0.78f, 0.48f, 0.18f);
            spriteRenderer.sortingOrder = 0;
            spriteRenderer.spriteSortPoint = SpriteSortPoint.Pivot;
            TrySetSortingLayer(spriteRenderer, "World", spriteRenderer.sortingOrder);

            if (spriteRenderer.sprite == null)
            {
                Debug.LogWarning("SeedShopPoint placeholder SpriteRenderer was created without a sprite. Replace it with shop art in a future art PR.");
            }

            var collider = shopObject.AddComponent<BoxCollider2D>();
            collider.isTrigger = true;
            collider.size = Vector2.one;

            var seedShopPoint = shopObject.AddComponent<SeedShopPoint>();
            var serializedShop = new SerializedObject(seedShopPoint);
            SetReference(serializedShop, "_inventoryManager", inventoryManager);
            SetReference(serializedShop, "_playerManager", playerManager);
            serializedShop.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(seedShopPoint);
        }

        private static CraftingModal CreateCraftingUi(CraftingRuntime craftingRuntime, ModalManager modalManager)
        {
            var canvasObject = new GameObject("CraftingCanvas", typeof(Canvas));
            canvasObject.GetComponent<Canvas>().renderMode = RenderMode.ScreenSpaceOverlay;
            var craftingModal = canvasObject.AddComponent<CraftingModal>();
            craftingModal.Configure(craftingRuntime, modalManager);
            return craftingModal;
        }

        private static void CreateCraftingStations(CraftingRuntime craftingRuntime, CraftingModal craftingModal)
        {
            // v8: respiro para a casa (keyart) — crafts afastados da fachada para o patio de terra ao
            // sul, homestead leste (X mantidos, Y de 1 -> -4). Coords 64x44: Workbench (23,-4),
            // Forge (27,-4), CookingStation (31,-4).
            CreateCraftingStation("Workbench", "farm_workbench_01", WorkshopType.Workbench, new Vector3(12f, -1f, 0f), new Color(0.58f, 0.36f, 0.18f), craftingRuntime, craftingModal);
            CreateCraftingStation("Forge", "farm_forge_01", WorkshopType.Forge, new Vector3(16f, -1f, 0f), new Color(0.58f, 0.23f, 0.16f), craftingRuntime, craftingModal);
            CreateCraftingStation("CookingStation", "farm_cooking_01", WorkshopType.CookingStation, new Vector3(20f, -1f, 0f), new Color(0.77f, 0.55f, 0.22f), craftingRuntime, craftingModal);

            // Craft approaches are part of the shared path network, not an isolated rectangular plaza.

        }

        private static void CreateCraftingStation(string label, string stationId, WorkshopType stationType, Vector3 position, Color color, CraftingRuntime craftingRuntime, CraftingModal craftingModal)
        {
            var craftingObject = new GameObject($"CraftingStation_{label}");
            craftingObject.transform.position = position;
            // spec_farm_scene_keyart_visual_corrections_v1: NAO anexar VisualScaleApplicator aqui.
            // O applicator reaplica profile.VisualScale (uniforme, ~1.3x o tamanho NATIVO do sprite)
            // em runtime no Awake, sobrescrevendo a escala do editor — no Play os crafts ficavam ~3u
            // (gigantes, maiores que o personagem). A escala correta e por ALTURA-ALVO
            // (ApplyUniformBespokeScale abaixo), que fica identica no editor e no runtime.

            var craftingPropName = stationType switch
            {
                WorkshopType.Forge => "forge",
                WorkshopType.CookingStation => "cooking_station",
                _ => "workbench",
            };
            var visual = new GameObject("Visual");
            visual.transform.SetParent(craftingObject.transform, false);
            var spriteRenderer = visual.AddComponent<SpriteRenderer>();
            var craftingBespokeSprite = WorldSpriteLibrary.Prop(craftingPropName);
            spriteRenderer.sprite = craftingBespokeSprite != null ? craftingBespokeSprite : GetBuiltinSprite();
            spriteRenderer.color = craftingBespokeSprite != null ? Color.white : color;
            spriteRenderer.sortingOrder = 0;
            spriteRenderer.spriteSortPoint = SpriteSortPoint.Pivot;
            TrySetSortingLayer(spriteRenderer, "World", spriteRenderer.sortingOrder);
            if (craftingBespokeSprite != null)
            {
                ApplyUniformBespokeScale(visual.transform, craftingBespokeSprite,
                    FarmSceneCompositionContract.CraftingVisualTargetHeight);
            }

            if (spriteRenderer.sprite == null)
            {
                Debug.LogWarning($"CraftingStation_{label} placeholder SpriteRenderer was created without a sprite. Replace it with workshop art in a future art PR.");
            }

            var collider = craftingObject.AddComponent<BoxCollider2D>();
            collider.isTrigger = true;
            // Preserve the existing world-space interaction/body footprint while the renderer shrinks.
            var previousRootScale = craftingBespokeSprite != null ? 2.1f / craftingBespokeSprite.bounds.size.y : 1f;
            collider.size = new Vector2(previousRootScale, 1.7f);

            // Interaction stays on the trigger root. The physical mass is a separate child so
            // the player cannot walk through the craft while still receiving the CraftingPoint.
            var solidBody = new GameObject("SolidBody");
            solidBody.transform.SetParent(craftingObject.transform);
            solidBody.transform.localPosition = new Vector3(0f,
                (craftingBespokeSprite != null ? 8f / craftingBespokeSprite.rect.height * FarmSceneCompositionContract.CraftingVisualTargetHeight : 0f) +
                FarmSceneCompositionContract.CraftingSolidColliderHeight * visual.transform.localScale.y * 0.5f, 0f);
            solidBody.transform.localScale = Vector3.one;
            var solidCollider = solidBody.AddComponent<BoxCollider2D>();
            solidCollider.isTrigger = false;
            solidCollider.size = new Vector2(FarmSceneCompositionContract.CraftingSolidColliderWidth,
                FarmSceneCompositionContract.CraftingSolidColliderHeight) * visual.transform.localScale.y;

            var craftingPoint = craftingObject.AddComponent<CraftingPoint>();
            craftingPoint.Configure(stationId, stationType, craftingRuntime, craftingModal);
            EditorUtility.SetDirty(craftingPoint);
        }

        private static void CreateFishingSpot(InventoryManager inventoryManager, Transform playerTransform)
        {
            var fishingObject = new GameObject("FishingSpot");
            // v7: margem oeste do lago SE (spec_farm_scene_relayout_v4 §15.5 v7).
            // Coord 64x44: (8, -9).
            fishingObject.transform.position = new Vector3(FarmLevel1LayoutContract.FishingSpotX, FarmLevel1LayoutContract.FishingSpotY, 0f);
            var lakeScaleConfig = AssetDatabase.LoadAssetAtPath<GameScaleConfigSO>(GameScaleConfigPath);
            var lakeScale = lakeScaleConfig != null ? lakeScaleConfig.LakeScale : 6f;
            fishingObject.transform.localScale = new Vector3(lakeScale, lakeScale, 1f);

            var spriteRenderer = fishingObject.AddComponent<SpriteRenderer>();
            var fishingWaterSprite = WorldSpriteLibrary.Ground("ground_water");
            spriteRenderer.sprite = fishingWaterSprite != null ? fishingWaterSprite : GetBuiltinSprite();
            spriteRenderer.color = fishingWaterSprite != null ? Color.white : new Color(0.18f, 0.42f, 0.85f);
            spriteRenderer.sortingOrder = 0;
            spriteRenderer.enabled = false;
            TrySetSortingLayer(spriteRenderer, "Ground", spriteRenderer.sortingOrder);

            if (spriteRenderer.sprite == null)
            {
                Debug.LogWarning("FishingSpot placeholder SpriteRenderer was created without a sprite. Replace it with water/fishing art in a future art PR.");
            }

            var fishingSpot = fishingObject.AddComponent<FishingSpot>();
            var serializedFishing = new SerializedObject(fishingSpot);
            serializedFishing.FindProperty("_fishingSpotId").stringValue = FarmLevel1LayoutContract.FishingSpotId;
            SetReference(serializedFishing, "_inventoryManager", inventoryManager);
            serializedFishing.ApplyModifiedPropertiesWithoutUndo();
            var body = playerTransform.GetComponent<BoxCollider2D>();
            var priorScale = playerTransform.localScale;
            var priorSize = body.size;
            Bounds runtimeBody;
            try
            {
                // Awake applies this profile in Play, after the creator's temporary visual scale.
                var scale = playerTransform.GetComponent<VisualScaleApplicator>();
                if (scale != null) scale.Apply();
                Physics2D.SyncTransforms();
                runtimeBody = body.bounds;
            }
            finally
            {
                playerTransform.localScale = priorScale;
                body.size = priorSize;
                Physics2D.SyncTransforms();
            }
            const float clearance = 0.12f;
            const float stanceHeight = 0.4f;
            var footBottomOffset = runtimeBody.min.y - playerTransform.position.y;
            var stanceBottom = FarmSceneSpatialContract.DockDeckSouthY + clearance - footBottomOffset;
            var availableHalfWidth = (FarmSceneSpatialContract.DockDeckEastX - FarmSceneSpatialContract.DockDeckWestX) * 0.5f
                - runtimeBody.extents.x - clearance;
            if (availableHalfWidth <= 0f) throw new System.InvalidOperationException("Player body cannot fit dock tip.");
            var stance = new GameObject("FishingStanceZone");
            stance.transform.SetParent(fishingObject.transform, false);
            stance.transform.position = new Vector3(FarmLevel1LayoutContract.FishingSpotX, stanceBottom + stanceHeight * 0.5f, 0f);
            var stanceCollider = stance.AddComponent<BoxCollider2D>();
            stanceCollider.isTrigger = true;
            stanceCollider.size = new Vector2(Mathf.Min(0.55f, availableHalfWidth) * 2f / fishingObject.transform.lossyScale.x,
                stanceHeight / fishingObject.transform.lossyScale.y);
            fishingSpot.ConfigureStanceZone(stanceCollider);
            EditorUtility.SetDirty(fishingSpot);

            // The north gangway meets land; the canonical lake notch opens only the wooden deck.
            var dock = CreateVisualRoot(fishingObject.transform, "Visual_FishingDock", Vector3.zero);
            var dockSprite = WorldSpriteLibrary.Prop("dock_keyart_v4");
            var dockRenderer = dock.gameObject.AddComponent<SpriteRenderer>();
            dockRenderer.sprite = dockSprite;
            dockRenderer.spriteSortPoint = SpriteSortPoint.Pivot;
            dockRenderer.sortingOrder = 4;
            TrySetSortingLayer(dockRenderer, "Ground", 4);
            //38 source pixels connect land entry to deck center, matching the existing2u approach.
            ApplyKnownOpaqueHeightScale(dock, dockSprite, 1.10f * 117f / 19f, 117f / 137f);
            AlignSpriteSupport(dock, dockSprite,
                new Vector3(FarmLevel1LayoutContract.DockEntranceX, FarmLevel1LayoutContract.DockEntranceY, 0f),
                new Vector2(48f, 101f));
            var boat = CreateVisualRoot(fishingObject.transform, "Visual_MooredBoat", Vector3.zero);
            var boatSprite = WorldSpriteLibrary.Prop("boat_keyart_v17");
            var boatRenderer = boat.gameObject.AddComponent<SpriteRenderer>();
            boatRenderer.sprite = boatSprite;
            boatRenderer.sortingOrder = 5;
            TrySetSortingLayer(boatRenderer, "Ground", 5);
            ApplyKnownOpaqueHeightScale(boat, boatSprite, 32f / 18.3f, 32f / 68f);
            AlignSpriteSupport(boat, boatSprite, new Vector3(17.4f, -9.1f, 0f), new Vector2(35f, 24f));
        }

        private static void CreateLakeEdgeTrigger(Transform parent, string name, Vector3 localPosition, Vector2 size)
        {
            var triggerObject = new GameObject(name);
            triggerObject.transform.SetParent(parent);
            triggerObject.transform.localPosition = localPosition;
            triggerObject.transform.localRotation = Quaternion.identity;
            triggerObject.transform.localScale = Vector3.one;

            var collider = triggerObject.AddComponent<BoxCollider2D>();
            collider.isTrigger = true;
            collider.size = size;
        }

        private static void CreateFarmSceneFoundationZones()
        {
            var parent = new GameObject("FarmSceneFoundationZones");
            parent.transform.position = Vector3.zero;

            // v7 (spec_farm_scene_relayout_v4 §15.5 v7): disposicao 64x44 borda aberta.
            // Spawn padrao no homestead leste (24,3).
            CreateFarmSceneZone(parent.transform, "Zone_PlayerSpawn", FarmSceneZoneType.PlayerSpawn, "farm_zone_player_spawn", new Vector3(16f, 3f, 0f), new Vector2(1.4f, 1.4f), new Color(0.2f, 0.45f, 0.95f, 0.65f));
            // Solo aravel — CropField cobre o MIOLO central (x[-18,16] y[-15,16]).
            CreateFarmSceneZoneFromFootprint(parent.transform, "Zone_CropField", FarmSceneZoneType.CropField, "farm_zone_crop_field", FarmSceneSpatialContract.CropField, new Color(0.35f, 0.22f, 0.12f, 0.25f));
            // Bosque DENSO borda oeste (x[-32,-22] y[0,17]).
            CreateFarmSceneZone(parent.transform, "Zone_ResourceTrees", FarmSceneZoneType.ResourceTrees, "farm_zone_resource_trees", new Vector3(FarmLevel1LayoutContract.ResourceTreesX, FarmLevel1LayoutContract.ResourceTreesY, 0f), new Vector2(10f, 17f), new Color(0.14f, 0.48f, 0.18f, 0.35f));
            CreateFarmSceneZone(parent.transform, "Zone_ResourceRocks", FarmSceneZoneType.ResourceRocks, "farm_zone_resource_rocks", new Vector3(FarmLevel1LayoutContract.ResourceRocksX, FarmLevel1LayoutContract.ResourceRocksY, 0f), new Vector2(2f, 2f), new Color(0.42f, 0.42f, 0.42f, 0.55f));
            // Forage cluster borda oeste (v7: 6 pontos em (-31,-4)(-29,-4)etc).
            CreateFarmSceneZone(parent.transform, "Zone_Forage", FarmSceneZoneType.Forage, "farm_zone_forage", new Vector3(-30f, -4f, 0f), new Vector2(4f, 6f), new Color(0.45f, 0.64f, 0.25f, 0.4f));
            // Lago SE v7 (x[5,31] y[-20,-6]).
            CreateFarmSceneZoneFromFootprint(parent.transform, "Zone_LakeFishing", FarmSceneZoneType.LakeFishing, "farm_zone_lake_fishing", FarmSceneSpatialContract.Lake, new Color(0.18f, 0.44f, 0.82f, 0.5f));
            // Envio + venda homestead leste (v7: ShippingBin 28,4 / SellPoint 24,5).
            CreateFarmSceneZone(parent.transform, "Zone_ShippingSellpoint", FarmSceneZoneType.ShippingSellpoint, "farm_zone_shipping_sellpoint", new Vector3(16f, 3f, 0f), new Vector2(8f, 3f), new Color(0.85f, 0.62f, 0.18f, 0.65f));
            // Construcoes BORDA SUL (v7: coop -22,-19 / barn -13,-19 / cheese -28,-19 / wine -8,-19).
            CreateFarmSceneZoneFromFootprint(parent.transform, "Zone_Construction", FarmSceneZoneType.Construction, "farm_zone_construction", FarmSceneSpatialContract.AnimalBuildings, new Color(0.58f, 0.45f, 0.32f, 0.45f));
            // Casa walk-in a leste (v7: centro 28,9, footprint ~7x6).
            CreateFarmSceneZoneFromFootprint(parent.transform, "Zone_HouseEntrance", FarmSceneZoneType.HouseEntrance, "farm_zone_house_entrance", FarmSceneSpatialContract.House, new Color(0.62f, 0.36f, 0.25f, 0.65f));
            // Portal da cidade na extrema direita (v7: 31, -1).
            CreateFarmSceneZoneFromFootprint(parent.transform, "Zone_TownExit", FarmSceneZoneType.TownExit, "farm_zone_town_exit", FarmSceneSpatialContract.TownExit, new Color(0.82f, 0.82f, 0.25f, 0.55f));
            // Caverna canto NO da montanha (v7: -28, 18.5) — MAIOR ~5x4.
            CreateFarmSceneZoneFromFootprint(parent.transform, "Zone_CaveEntrance", FarmSceneZoneType.CaveEntrance, "farm_zone_cave_entrance", FarmSceneSpatialContract.CaveMouth, new Color(0.35f, 0.28f, 0.5f, 0.65f));
        }

        private static void CreateFarmSceneZoneFromFootprint(Transform parent, string name,
            FarmSceneZoneType zoneType, string stableId, string footprintId, Color color)
        {
            if (!FarmSceneSpatialContract.TryGet(footprintId, out var footprint))
            {
                throw new System.InvalidOperationException("Farm spatial footprint is missing: " + footprintId);
            }

            var bounds = footprint.Bounds;
            CreateFarmSceneZone(parent, name, zoneType, stableId,
                new Vector3(bounds.center.x, bounds.center.y, 0f), bounds.size, color);
        }

        private static void CreateFarmSceneZone(
            Transform parent,
            string name,
            FarmSceneZoneType zoneType,
            string stableId,
            Vector3 position,
            Vector2 size,
            Color color)
        {
            var markerObject = new GameObject(name);
            markerObject.transform.SetParent(parent);
            markerObject.transform.position = position;
            // v5 (spec_farm_scene_relayout_v4 §15.3 item 1): zonas NAO renderizam em jogo.
            // SpriteRenderer removido — zona e visivel APENAS via OnDrawGizmos em FarmSceneZoneMarker.
            // O collider trigger permanece para logica (FarmForageRuntimeService, etc.).
            // A escala do transform nao importa mais para visual (collider usa size em space local).
            markerObject.transform.localScale = Vector3.one;

            var collider = markerObject.AddComponent<BoxCollider2D>();
            collider.isTrigger = true;
            collider.size = size; // tamanho real da zona em world units (sem depender de localScale)

            var marker = markerObject.AddComponent<FarmSceneZoneMarker>();
            var serializedMarker = new SerializedObject(marker);
            serializedMarker.FindProperty("zoneType").enumValueIndex = (int)zoneType;
            serializedMarker.FindProperty("stableId").stringValue = stableId;
            serializedMarker.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(marker);
        }

        // The farm-only grid keeps the authored grass clusters readable at native sprite density.
        private static void CreateFarmGroundTexture()
        {
            var grass = WorldSpriteLibrary.Ground("ground_grass_contact_v16");
            if (grass == null)
                throw new System.InvalidOperationException("Farm grass keyart v2 asset is missing.");

            var ground = new GameObject("FarmGround");
            float cellSize = WorldTilemapGround.SpriteWorldSize(grass);
            var tilemap = WorldTilemapGround.GetOrCreateLayer(ground.transform, "WorldGrid", "Ground", cellSize, 0, "Ground");
            tilemap.tileAnchor = new Vector3(0.5f, 0f, 0f);
            tilemap.color = new Color(0.8f, 0.85f, 0.78f);
            WorldTilemapGround.PaintRect(tilemap, grass, new Vector2(-1f, -1f), new Vector2(112f, 80f));
        }

        private static ItemPickupRegistry CreateItemPickups(InventoryManager inventoryManager)
        {
            var parent = new GameObject("ItemPickups");
            parent.transform.position = Vector3.zero;
            var registry = parent.AddComponent<ItemPickupRegistry>();

            var pickups = new ItemPickup[1];
            // v7: perto do spawn homestead (spec_farm_scene_relayout_v4 §15.5 v7).
            // Coord 64x44: (22, 1) — homestead leste, acessivel ao sair da casa.
            pickups[0] = CreateItemPickup(parent.transform, 0, "item_seed_carrot", 1, new Vector3(13f, 2f, 0f), inventoryManager);
            registry.Configure(pickups);
            EditorUtility.SetDirty(registry);
            return registry;
        }

        private static ItemPickup CreateItemPickup(
            Transform parent,
            int pickupIndex,
            string itemId,
            int amount,
            Vector3 position,
            InventoryManager inventoryManager)
        {
            var pickupObject = new GameObject("DebugCarrotSeedPickup");
            pickupObject.transform.SetParent(parent);
            pickupObject.transform.position = position;
            if (!ScaleProfileLibrary.AttachApplicator(pickupObject, EntityScaleCategory.Pickup))
            {
                pickupObject.transform.localScale = new Vector3(0.65f, 0.65f, 1f);
            }

            var spriteRenderer = pickupObject.AddComponent<SpriteRenderer>();
            spriteRenderer.sprite = GetBuiltinSprite();
            spriteRenderer.color = new Color(0.95f, 0.5f, 0.22f);
            spriteRenderer.sortingOrder = 0;
            spriteRenderer.spriteSortPoint = SpriteSortPoint.Pivot;
            TrySetSortingLayer(spriteRenderer, "World", spriteRenderer.sortingOrder);

            if (spriteRenderer.sprite == null)
            {
                Debug.LogWarning("DebugCarrotSeedPickup placeholder SpriteRenderer was created without a sprite. Replace it with item art in a future art PR.");
            }

            var collider = pickupObject.AddComponent<BoxCollider2D>();
            collider.isTrigger = true;
            collider.size = Vector2.one;

            var pickup = pickupObject.AddComponent<ItemPickup>();
            var serializedPickup = new SerializedObject(pickup);
            serializedPickup.FindProperty("_pickupIndex").intValue = pickupIndex;
            serializedPickup.FindProperty("_itemId").stringValue = itemId;
            serializedPickup.FindProperty("_amount").intValue = amount;
            SetReference(serializedPickup, "_inventoryManager", inventoryManager);
            SetReference(serializedPickup, "_spriteRenderer", spriteRenderer);
            SetReference(serializedPickup, "_collider", collider);
            serializedPickup.ApplyModifiedPropertiesWithoutUndo();

            pickup.Configure(pickupIndex, itemId, amount, inventoryManager);
            EditorUtility.SetDirty(pickup);
            return pickup;
        }

        // WAVE_INTEGRATION_09: GameplayInputRouter provides centralized I/K/Esc routing.
        // InventoryPanelController and CharacterEquipmentPanelController auto-create via
        // [RuntimeInitializeOnLoadMethod] - they do not need explicit scene wiring.
        private static void CreateGameplayInputRouter()
        {
            var routerObject = new GameObject("GameplayInputRouter");
            routerObject.AddComponent<GameplayInputRouter>();
        }

        // WAVE_INTEGRATION_11: Creates the ActiveSkillExecutionController in the scene.
        // This controller bridges numeric keys 1-4 → active skill slots → SkillEffectRegistry → executor.
        // The RuntimeInitializeOnLoadMethod in ActiveSkillExecutionController creates it at runtime
        // if not present, but scene placement allows inspector wiring for future expansions.
        private static void CreateActiveSkillExecutionController()
        {
            var controllerObject = new GameObject("ActiveSkillExecutionController");
            var controller = controllerObject.AddComponent<CindarsHope.Skills.Runtime.Effects.ActiveSkillExecutionController>();
            EditorUtility.SetDirty(controller);
        }

        private static void CreateDebugHud(
            PlayerManager playerManager,
            InventoryManager inventoryManager,
            HungerManager hungerManager,
            InteractionSystem interactionSystem,
            TimeManager timeManager,
            SaveManager saveManager)
        {
            var hudObject = new GameObject("DebugHud");
            var debugHud = hudObject.AddComponent<DebugHud>();
            var serializedHud = new SerializedObject(debugHud);
            SetReference(serializedHud, "_playerManager", playerManager);
            SetReference(serializedHud, "_inventoryManager", inventoryManager);
            SetReference(serializedHud, "_hungerManager", hungerManager);
            SetReference(serializedHud, "_interactionSystem", interactionSystem);
            SetReference(serializedHud, "_timeManager", timeManager);
            SetReference(serializedHud, "_saveManager", saveManager);
            serializedHud.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(debugHud);
        }

        // F17: Fonte de Anya física (bacia + água + pedestal) perto da casa, com interactable
        // e wiring do respawn point no GameBootstrap (_anyaFountain).
        private static void CreateFonteAnya(CindarsHope.Core.Bootstrap.GameBootstrap bootstrap)
        {
            var fonteRoot = new GameObject("FonteAnya");
            // v7: borda oeste, clareira do bosque — marco cenico + respawn (preservar wiring _anyaFountain).
            // Coord 64x44 (spec_farm_scene_relayout_v4 §15.5 v7): (-24, 4).
            fonteRoot.transform.position = new Vector3(FarmLevel1LayoutContract.FonteAnchorX, FarmLevel1LayoutContract.FonteAnchorY, 0f);

            // Sprite bespoke unico (substitui Pedestal+Bacia+Agua esticados). Escala aplicada num
            // child "Visual" (fonteRoot fica em scale 1) para nao afetar o BoxCollider2D do root.
            var fonteVisual = new GameObject("Visual");
            fonteVisual.transform.SetParent(fonteRoot.transform);
            fonteVisual.transform.localPosition = Vector3.zero;
            var fonteSprite = WorldSpriteLibrary.Prop("fountain_keyart_v3");
            var fonteRenderer = fonteVisual.AddComponent<SpriteRenderer>();
            fonteRenderer.sprite = fonteSprite != null ? fonteSprite : GetBuiltinSprite();
            fonteRenderer.color = Color.white;
            fonteRenderer.sortingOrder = 0;
            fonteRenderer.spriteSortPoint = SpriteSortPoint.Pivot;
            TrySetSortingLayer(fonteRenderer, "World", 0);
            if (fonteSprite != null)
            {
                ApplyKnownOpaqueHeightScale(fonteVisual.transform, fonteSprite, 7f, 137f / 159f);
                AlignSpriteSupport(fonteVisual.transform, fonteSprite, fonteRoot.transform.position, new Vector2(85f, 43f));
            }
            else
            {
                fonteVisual.transform.localScale = new Vector3(1.6f, 0.55f, 1f);
            }

            var depthGroup = new GameObject("FountainDepthGroup");
            depthGroup.transform.SetParent(fonteRoot.transform, false);
            var sortingGroup = depthGroup.AddComponent<UnityEngine.Rendering.SortingGroup>();
            sortingGroup.sortingLayerName = "World";
            sortingGroup.sortingOrder = 0;
            fonteVisual.transform.SetParent(depthGroup.transform, true);

            // spec_farm_scene_keyart_visual_corrections_v1: anel de flores brancas em volta da
            // fonte (raio ~3u), como na keyart. Apenas SpriteRenderer — sem collider novo.
            var fonteClearingFlowerLocalPositions = new[]
            {
                new Vector3(-3f, 0f, 0f),
                new Vector3(3f, 0f, 0f),
                new Vector3(-1.5f, 2.6f, 0f),
                new Vector3(1.5f, 2.6f, 0f),
                new Vector3(-1.5f, -2.6f, 0f),
                new Vector3(1.5f, -2.6f, 0f),
            };
            var fonteFlowerSprite = WorldSpriteLibrary.Foliage("wildflowers_keyart_v4");
            if (fonteFlowerSprite != null)
            {
                for (var fi = 0; fi < fonteClearingFlowerLocalPositions.Length; fi++)
                {
                    var flowerVisual = CreateVisualRoot(fonteRoot.transform, $"Visual_ClearingFlower_{fi + 1:00}",
                        fonteClearingFlowerLocalPositions[fi]);
                    flowerVisual.localScale = new Vector3(0.8f, 0.8f, 1f);
                    var flowerRenderer = flowerVisual.gameObject.AddComponent<SpriteRenderer>();
                    flowerRenderer.sprite = fonteFlowerSprite;
                    flowerRenderer.color = Color.white;
                    flowerRenderer.sortingOrder = 1;
                    flowerRenderer.spriteSortPoint = SpriteSortPoint.Pivot;
                    TrySetSortingLayer(flowerRenderer, "World", flowerRenderer.sortingOrder);
                }
            }
            else
            {
                UnityEngine.Debug.LogWarning("[FonteAnya] wiring-warning: foliage/flower_patch nao carregou — clareira sem anel de flores.");
            }

            var collider = fonteRoot.AddComponent<BoxCollider2D>();
            collider.isTrigger = true;
            collider.size = new Vector2(5.8f, 2.4f);
            CreateContractSolidBase(fonteRoot.transform, "SolidBasin", FarmSettlementPhysicsContract.FountainBasin);
            foreach (var foot in FarmSettlementPhysicsContract.FountainColumnFeet)
                CreateContractSolidBase(fonteRoot.transform, foot.Id, foot);

            var respawn = new GameObject("RespawnPoint");
            respawn.transform.SetParent(fonteRoot.transform, false);
            respawn.transform.localPosition = new Vector3(0f, -1.3f, 0f);
            var fountain = respawn.AddComponent<CindarsHope.Core.Respawn.AnyaFountain>();
            fonteRoot.AddComponent<CindarsHope.Fonte.FonteInteractable>();

            if (bootstrap != null)
            {
                var serializedBootstrap = new SerializedObject(bootstrap);
                SetReference(serializedBootstrap, "_anyaFountain", fountain);
                serializedBootstrap.ApplyModifiedPropertiesWithoutUndo();
                EditorUtility.SetDirty(bootstrap);
            }

            EditorUtility.SetDirty(fonteRoot);
        }

        // CreateFontePart (pedestal/bacia/agua esticados) removido — CreateFonteAnya agora usa um
        // unico sprite bespoke (Prop("fonte_anya")) num child "Visual" (art PR, ver CreateFonteAnya).

        // ── Constantes do padrao de casa percorrivel (replicam CreateMvpTownScene) ────────────────
        private const float FarmWallThickness = 0.22f;
        private const float FarmDoorGapWidth  = 1.0f;

        // v7 (spec_farm_scene_relayout_v4 §15.5 v7): Casa WALK-IN da fazenda.
        // Centro (28,9), footprint 7x6, porta ao sul (y negativo). Interior percorrivel.
        // Bed + BedLetter + FarmHouseChest criados DENTRO do interior.
        // RoofRevealController some ao entrar; HouseDoorInteractable [E] abre.
        // Padrao replicado de CreateMvpTownScene.CreateWalkInHouse (proibido editar aquele arquivo).
        private static void CreateFarmWalkInHouse()
        {
            const float cx = FarmLevel1LayoutContract.HouseStartX;
            const float cy = FarmLevel1LayoutContract.HouseStartY;
            const float w  = FarmLevel1LayoutContract.HouseWidth;
            const float h  = FarmLevel1LayoutContract.HouseHeight;
            float hw = w * 0.5f;
            float hh = h * 0.5f;
            // The physical door meets the leaf; the approved exterior staircase stays below it.
            float doorY = FarmHouseDoorArtAuthoring.DoorGroundY - cy;
            float northY = hh;
            float interiorHeight = northY - doorY;
            float interiorCenterY = (northY + doorY) * 0.5f;

            var house = new GameObject("FarmHouse");
            house.transform.position = new Vector3(cx, cy, 0f);

            // Chao andavel (sem collider — jogador anda sobre ele). Tilado (nao esticado).
            var floor = new GameObject("Floor");
            floor.transform.SetParent(house.transform);
            floor.transform.localPosition = new Vector3(0f, -hh, 0f);
            floor.transform.localScale = Vector3.one;
            var floorSr = floor.AddComponent<SpriteRenderer>();
            var houseFloorSprite = WorldSpriteLibrary.Building("wall_plank");
            floorSr.sprite = houseFloorSprite != null ? houseFloorSprite : GetBuiltinSprite();
            floorSr.color = houseFloorSprite != null ? Color.white : new Color(0.78f, 0.72f, 0.62f); // fallback piso madeira claro
            floorSr.drawMode = SpriteDrawMode.Tiled;
            floorSr.size = new Vector2(w, interiorHeight);
            // Tiled bounds are pivot-dependent; align the rendered floor to the useful room.
            var floorPivot = floorSr.sprite.pivot / floorSr.sprite.rect.size;
            floor.transform.localPosition = new Vector3((floorPivot.x - 0.5f) * w,
                interiorCenterY + (floorPivot.y - 0.5f) * interiorHeight, 0f);
            floorSr.sortingOrder = 5;
            TrySetSortingLayer(floorSr, "Ground", 5);

            // Paredes solidas (3 inteiras + vao da porta dividido em 2 laterais).
            CreateFarmInteriorWall(house.transform, "Wall_Left",  new Vector3(-hw, interiorCenterY, 0f), new Vector2(FarmWallThickness, interiorHeight));
            CreateFarmInteriorWall(house.transform, "Wall_Right", new Vector3( hw, interiorCenterY, 0f), new Vector2(FarmWallThickness, interiorHeight));
            // Parede oposta a porta (norte): inteira.
            CreateFarmInteriorWall(house.transform, "Wall_Top",   new Vector3(0f, northY, 0f), new Vector2(w, FarmWallThickness));
            // Parede do lado da porta (sul): dividida ao redor do vao.
            float sideWidth  = (w - FarmDoorGapWidth) * 0.5f;
            float sideCenter = (FarmDoorGapWidth + sideWidth) * 0.5f;
            CreateFarmInteriorWall(house.transform, "Wall_BottomL", new Vector3(-sideCenter, doorY, 0f), new Vector2(sideWidth, FarmWallThickness));
            CreateFarmInteriorWall(house.transform, "Wall_BottomR", new Vector3( sideCenter, doorY, 0f), new Vector2(sideWidth, FarmWallThickness));

            // Porta funcional no vao (HouseDoorInteractable — [E] abre/fecha).
            var door = CreateFarmHouseDoor(house.transform, doorY);

            // Furniture roots retain interaction identity; only their visuals are scaled.
            FarmHouseInteriorAuthoring.CreateFurniture<CindarsHope.World.BedInteractable>(
                house.transform, "Bed", WorldSpriteLibrary.Interior("bed"),
                new Vector2(12.7f, 14f), 2.2f, new Vector2(1.75f, 1.4f), 0.08f);

            // BedLetter — ao lado da cama.
            var letterObj = new GameObject("BedLetter");
            letterObj.transform.SetParent(house.transform);
            letterObj.transform.localPosition = new Vector3(14.35f - cx, 14.2f - cy, 0f);
            letterObj.transform.localScale = new Vector3(0.45f, 0.45f, 1f);
            var letterSr = letterObj.AddComponent<SpriteRenderer>();
            letterSr.sprite = GetBuiltinSprite();
            letterSr.color = new Color(0.95f, 0.92f, 0.78f);
            letterSr.sortingOrder = 0;
            letterSr.spriteSortPoint = SpriteSortPoint.Pivot;
            TrySetSortingLayer(letterSr, "World", 0);
            var letterCol = letterObj.AddComponent<BoxCollider2D>();
            letterCol.isTrigger = true;
            letterCol.size = Vector2.one;
            letterObj.AddComponent<CindarsHope.World.LetterInteractable>();
            EditorUtility.SetDirty(letterObj);

            FarmHouseInteriorAuthoring.CreateFurniture<CindarsHope.World.FarmHouseChestInteractable>(
                house.transform, "FarmHouseChest", AssetDatabase.LoadAssetAtPath<Sprite>(
                    "Assets/_Game/Art/Generated/World/cave/biome_stone_cavern/chest_closed.png"),
                new Vector2(18.1f, 15.1f), 1.1f, new Vector2(1f, 0.48f), 0.04f);

            // Exterior/telhado: UM sprite bespoke (Building("farmhouse")) cobrindo o footprint da
            // casa (fachada frontal + telhado). RoofRevealController some ao entrar (mesmo objeto
            // registrado, so que agora um unico SpriteRenderer em vez de roof+ridge esticados).
            // drawMode Simple (nao Tiled) — a arte bespoke e uma imagem unica, nao uma textura tileavel.
            var roof = new GameObject("Roof");
            roof.transform.SetParent(house.transform);
            roof.transform.localPosition = Vector3.zero;
            var roofSr = roof.AddComponent<SpriteRenderer>();
            var houseRoofSprite = FarmHouseDoorArtAuthoring.FacadeAtDoorDepth();
            roofSr.sprite = houseRoofSprite != null ? houseRoofSprite : GetBuiltinSprite();
            roofSr.color = houseRoofSprite != null ? Color.white : new Color(0.42f, 0.20f, 0.14f); // vermelho-telha
            roofSr.spriteSortPoint = SpriteSortPoint.Pivot;
            roofSr.sortingOrder = 0;
            TrySetSortingLayer(roofSr, "World", 0);
            if (houseRoofSprite != null)
            {
                roofSr.drawMode = SpriteDrawMode.Simple;
                // Direct keyart extraction: alpha x[21,198), y[12,192) in the212x205 source.
                // The stair support, rather than the canvas center, meets the existing door gap.
                const float targetOpaqueWidth = FarmSceneCompositionContract.HomesteadRoofTargetWidth;
                const float opaqueWidthRatio = 177f / 212f;
                var scale = targetOpaqueWidth / (houseRoofSprite.bounds.size.x * opaqueWidthRatio);
                roof.transform.localScale = new Vector3(scale, scale, 1f);
                AlignSpriteSupport(roof.transform, houseRoofSprite,
                    new Vector3(cx, cy - hh, 0f), new Vector2(122f, 13f));
            }
            else
            {
                roofSr.drawMode = SpriteDrawMode.Tiled;
                roofSr.size = new Vector2(w + 0.5f, h + 0.5f);
            }

            // Trigger de revelacao do telhado.
            var revealObj = new GameObject("RoofReveal");
            revealObj.transform.SetParent(house.transform);
            revealObj.transform.localPosition = new Vector3(0f, interiorCenterY, 0f);
            var revealTrigger = revealObj.AddComponent<BoxCollider2D>();
            revealTrigger.isTrigger = true;
            revealTrigger.size = new Vector2(w - FarmWallThickness, interiorHeight - FarmWallThickness);
            var reveal = revealObj.AddComponent<RoofRevealController>();
            var interiorRenderers = new List<SpriteRenderer>();
            var exteriorRenderers = new List<SpriteRenderer> { roofSr };
            foreach (var interiorRenderer in house.GetComponentsInChildren<SpriteRenderer>())
            {
                if (interiorRenderer == roofSr) continue;
                if (interiorRenderer.transform.IsChildOf(door.transform))
                {
                    // Leaf remains visible from either side, controlled only by its current pose.
                    if (interiorRenderer.gameObject.name == "Threshold") exteriorRenderers.Add(interiorRenderer);
                    continue;
                }
                interiorRenderers.Add(interiorRenderer);
            }
            reveal.Configure(exteriorRenderers.ToArray(), interiorRenderers: interiorRenderers.ToArray());
            reveal.ConfigureFeetOccupancy(revealTrigger);
            EditorUtility.SetDirty(reveal);

            EditorUtility.SetDirty(house);
        }

        // Parede de interior (colisao solida) — replica CreateInteriorWall da cidade.
        private static void CreateFarmInteriorWall(Transform parent, string name, Vector3 localPos, Vector2 size)
        {
            var wall = new GameObject(name);
            wall.transform.SetParent(parent);
            wall.transform.localPosition = localPos;
            // spec_codex_13: parede solida entra no layer WorldSolid (obstacle avoidance de inimigo).
            CindarsHope.Editor.Physics.GenerateGameplayPhysicsLayers.TryAssignLayer(
                wall, CindarsHope.Editor.Physics.GenerateGameplayPhysicsLayers.WorldSolid);
            var col = wall.AddComponent<BoxCollider2D>();
            col.isTrigger = false;
            col.size = size;

            // Visual simples de pedra, TILADO (nao esticado) — localScale fica 1, sr.size cobre a parede.
            var visual = CreateVisualRoot(wall.transform, "Visual", new Vector3(0f, -size.y * 0.5f, 0f));
            var sr = visual.gameObject.AddComponent<SpriteRenderer>();
            var interiorWallSprite = WorldSpriteLibrary.Building("wall_stone");
            sr.sprite = interiorWallSprite != null ? interiorWallSprite : GetBuiltinSprite();
            sr.color = interiorWallSprite != null ? Color.white : new Color(0.50f, 0.46f, 0.40f); // cinza-pedra
            sr.drawMode = SpriteDrawMode.Tiled;
            sr.size = size;
            sr.sortingOrder = 0;
            sr.spriteSortPoint = SpriteSortPoint.Pivot;
            TrySetSortingLayer(sr, "World", 0);
            // localScale permanece 1 (sem stretch); col.size ja e "size" diretamente (setado acima).
        }

        // Porta da casa de fazenda (HouseDoorInteractable — [E] abre). Layer World, order 0 — desempate
        // contra o shell de parede via epsilon de pivot em Y (nunca sortingOrder, ver contrato de
        // sorting da FASE 1 / CreateMvpTownScene.CreateHouseDoor).
        // doorY = posicao Y local da porta (negativo = sul, positivo = norte).
        private const float FarmDoorPivotEpsilon = 0.01f;

        private static HouseDoorInteractable CreateFarmHouseDoor(Transform house, float doorY)
        {
            var door = new GameObject("Door");
            door.transform.SetParent(house, false);
            door.transform.localPosition = new Vector3(0f, doorY, 0f);
            CindarsHope.Editor.Physics.GenerateGameplayPhysicsLayers.TryAssignLayer(
                door, CindarsHope.Editor.Physics.GenerateGameplayPhysicsLayers.WorldSolid);
            var threshold = new GameObject("Threshold");
            threshold.transform.SetParent(door.transform, false);
            var leaf = new GameObject("Leaf");
            leaf.transform.SetParent(door.transform, false);
            var blocker = door.AddComponent<BoxCollider2D>();
            blocker.size = new Vector2(FarmDoorGapWidth, FarmWallThickness);
            var interact = door.AddComponent<BoxCollider2D>();
            interact.isTrigger = true;
            interact.size = new Vector2(FarmDoorGapWidth + 0.6f, FarmWallThickness + 2f);
            var interactable = door.AddComponent<HouseDoorInteractable>();
            FarmHouseDoorArtAuthoring.Configure(interactable, leaf.transform, threshold.transform, blocker);
            EditorUtility.SetDirty(interactable);
            return interactable;
        }

        // F16: cama dentro da casa v4 — dormir voluntario com confirmacao.
        // NOTA: mantido como metodo legado (nao chamado na v5 — casa walk-in cria a cama internamente).
        private static void CreateFarmBed()
        {
            var bedObject = new GameObject("Bed");
            // v5: dentro da casa walk-in (centro 21,7 footprint 7x6 — spec_farm_scene_relayout_v4 §15.2 v5).
            // Posicao dentro do interior: canto NW do comodo.
            bedObject.transform.position = new Vector3(19f, 8.5f, 0f);
            bedObject.transform.localScale = new Vector3(1.2f, 0.7f, 1f);

            var spriteRenderer = bedObject.AddComponent<SpriteRenderer>();
            var legacyBedSprite = WorldSpriteLibrary.Interior("bed");
            spriteRenderer.sprite = legacyBedSprite != null ? legacyBedSprite : GetBuiltinSprite();
            spriteRenderer.color = legacyBedSprite != null ? Color.white : new Color(0.55f, 0.30f, 0.45f);
            spriteRenderer.sortingOrder = 2;
            TrySetSortingLayer(spriteRenderer, "Ground", spriteRenderer.sortingOrder);

            var collider = bedObject.AddComponent<BoxCollider2D>();
            collider.isTrigger = true;
            collider.size = Vector2.one;

            bedObject.AddComponent<CindarsHope.World.BedInteractable>();
            EditorUtility.SetDirty(bedObject);
        }

        // fable_63: carta narrativa sobre a cama. Interactable padrao (LetterInteractable) que
        // mostra o texto da carta ("Procure Corvus na cidade") e persiste o estado de leitura.
        // v4: dentro da casa ao lado da cama.
        private static void CreateBedLetter()
        {
            var letterObject = new GameObject("BedLetter");
            // v5: dentro da casa walk-in ao lado da cama (spec_farm_scene_relayout_v4 §15.2 v5).
            letterObject.transform.position = new Vector3(20.5f, 8.5f, 0f);
            letterObject.transform.localScale = new Vector3(0.45f, 0.45f, 1f);

            var spriteRenderer = letterObject.AddComponent<SpriteRenderer>();
            spriteRenderer.sprite = GetBuiltinSprite();
            spriteRenderer.color = new Color(0.95f, 0.92f, 0.78f);
            spriteRenderer.sortingOrder = 3;
            TrySetSortingLayer(spriteRenderer, "Ground", spriteRenderer.sortingOrder);

            var collider = letterObject.AddComponent<BoxCollider2D>();
            collider.isTrigger = true;
            collider.size = Vector2.one;

            letterObject.AddComponent<CindarsHope.World.LetterInteractable>();
            EditorUtility.SetDirty(letterObject);
        }

        // spec_farm_scene_relayout_v4: bau de armazenamento da casa. Dentro da casa walk-in (v5).
        // Posicao dentro do interior da casa (centro 21,7): canto leste do comodo.
        private static void CreateFarmHouseChest()
        {
            var chestObject = new GameObject("FarmHouseChest");
            chestObject.transform.position = new Vector3(23f, 8.5f, 0f);
            chestObject.transform.localScale = new Vector3(0.9f, 0.9f, 1f);

            var spriteRenderer = chestObject.AddComponent<SpriteRenderer>();
            spriteRenderer.sprite = GetBuiltinSprite();
            spriteRenderer.color = new Color(0.52f, 0.38f, 0.18f); // cor de bau (madeira escura)
            spriteRenderer.sortingOrder = 2;
            TrySetSortingLayer(spriteRenderer, "Ground", spriteRenderer.sortingOrder);

            var collider = chestObject.AddComponent<BoxCollider2D>();
            collider.isTrigger = true;
            collider.size = Vector2.one;

            chestObject.AddComponent<CindarsHope.World.FarmHouseChestInteractable>();
            EditorUtility.SetDirty(chestObject);
        }

        // F15: liga a RainIrrigationIntegration (WAVE 02, antes órfã) ao registry real via runner.
        private static void CreateRainIrrigation(FarmPlotRegistry farmPlotRegistry)
        {
            var rainObject = new GameObject("RainIrrigation");
            var integration = rainObject.AddComponent<RainIrrigationIntegration>();
            var runner = rainObject.AddComponent<RainIrrigationRunner>();

            var serializedRunner = new SerializedObject(runner);
            SetReference(serializedRunner, "_integration", integration);
            SetReference(serializedRunner, "_plotRegistry", farmPlotRegistry);
            serializedRunner.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(runner);
        }

        private static FarmPlotRegistry CreateFarmPlots(InventoryManager inventoryManager, StaminaManager staminaManager)
        {
            var seedDatabase = AssetDatabase.LoadAssetAtPath<SeedDatabaseSO>(SeedDatabasePath);
            if (seedDatabase == null)
            {
                Debug.LogWarning($"SeedDatabaseSO not found at {SeedDatabasePath}. Assign it manually on FarmPlot objects.");
            }

            var parent = new GameObject("FarmPlots");
            parent.transform.position = Vector3.zero;
            var registry = parent.AddComponent<FarmPlotRegistry>();

            // spec_farm_scene_relayout_v4 (Desvio 1 corrigido 2026-06-26):
            // O campo aberto agora usa o tile system "arar qualquer terra" da Spec B.
            // Os 24 canteiros fixos (main 4x4 + east 2x4) foram removidos.
            // O registry existe vazio para que CreateRainIrrigation e FarmSectionProvider
            // possam referenciar o componente sem NullReferenceException.
            registry.Configure(new FarmPlot[0]);
            EditorUtility.SetDirty(registry);
            return registry;
        }

        private static FarmPlot CreateFarmPlot(Transform parent, int plotIndex, Vector3 position, InventoryManager inventoryManager, SeedDatabaseSO seedDatabase, StaminaManager staminaManager)
        {
            var plotObject = new GameObject($"FarmPlot_{plotIndex:00}");
            plotObject.transform.SetParent(parent);
            plotObject.transform.position = position;
            plotObject.transform.localScale = new Vector3(1.1f, 1.1f, 1f);

            var spriteRenderer = plotObject.AddComponent<SpriteRenderer>();
            var plotSoilSprite = WorldSpriteLibrary.Ground("ground_soil");
            spriteRenderer.sprite = plotSoilSprite != null ? plotSoilSprite : GetBuiltinSprite();
            spriteRenderer.sortingOrder = 1;
            TrySetSortingLayer(spriteRenderer, "Ground", spriteRenderer.sortingOrder);

            if (spriteRenderer.sprite == null)
            {
                Debug.LogWarning($"{plotObject.name} placeholder SpriteRenderer was created without a sprite. Replace it with plot art in a future art PR.");
            }

            var collider = plotObject.AddComponent<BoxCollider2D>();
            collider.isTrigger = true;
            collider.size = Vector2.one;

            var farmPlot = plotObject.AddComponent<FarmPlot>();
            var serializedPlot = new SerializedObject(farmPlot);
            SetReference(serializedPlot, "_spriteRenderer", spriteRenderer);
            SetReference(serializedPlot, "_inventoryManager", inventoryManager);
            SetReference(serializedPlot, "_seedDatabase", seedDatabase);
            SetReference(serializedPlot, "_staminaManager", staminaManager);
            serializedPlot.FindProperty("_temporarySequentialSliceMode").boolValue = plotIndex == 0;
            serializedPlot.FindProperty("_temporarySequentialSeedId").stringValue = "seed_carrot";
            serializedPlot.ApplyModifiedPropertiesWithoutUndo();

            farmPlot.Configure(plotIndex, inventoryManager, seedDatabase);
            farmPlot.ResetPlot();
            EditorUtility.SetDirty(farmPlot);
            return farmPlot;
        }

        private static TreeRegistry CreateTrees(InventoryManager inventoryManager)
        {
            var treeData = AssetDatabase.LoadAssetAtPath<TreeDataSO>(TreeDataPath);
            if (treeData == null)
            {
                Debug.LogWarning($"TreeDataSO not found at {TreeDataPath}. Assign it manually on TreeNode objects.");
            }

            var parent = new GameObject("Trees");
            parent.transform.position = Vector3.zero;
            var registry = parent.AddComponent<TreeRegistry>();

            // Stable IDs survive the visual relayout; positions form irregular forest patches.
            var positions = FarmDecorationPlanner.PlanFarmTreePositions();
            var trees = new TreeNode[positions.Count];
            for (var index = 0; index < trees.Length; index++)
                trees[index] = CreateTree(parent.transform, index, positions[index], treeData, inventoryManager);

            registry.Configure(trees);
            EditorUtility.SetDirty(registry);

            // FASE 3 v7: debris no miolo — pedras e mato espalhados (limpáveis).
            // ~12 pedras (RockResource/node simples) e ~10 moitas/mato distribuidos no miolo central.
            // Nota: usam FarmResourceInteractable (Rock) e ForagePoint como placeholders visuais.
            CreateMioloPedras(parent, inventoryManager);
            CreateMioloMoitas(parent, inventoryManager);

            return registry;
        }

        // spec: borda natural do perimetro da fazenda — substitui a cerca-trilho removida de
        // CreateBound. Planta UMA fileira de arvores logo por DENTRO das bordas Sul e Leste,
        // formando uma moldura natural (a keyart usa floresta/montanha/agua como bordas, nao
        // cerca). Oeste ja tem o bosque denso de CreateTrees — nao duplicar. Norte e a montanha
        // (CreateMountainBarrier). Indices 200+ para nao colidir com os 0-67 do bosque/miolo.
        private static void CreateFarmPerimeterTreeline(TreeDataSO treeData, InventoryManager inventoryManager)
        {
            if (treeData == null)
            {
                Debug.LogWarning($"TreeDataSO not found at {TreeDataPath}. Perimeter treeline trees will be unassigned.");
            }

            var parent = new GameObject("PerimeterTreeline");
            parent.transform.position = Vector3.zero;

            var index = 200;

            // -- Borda SUL (y≈-21): x=-30 ate 30, espacadas ~4u. Abaixo da fileira de animais (y-19). --
            for (var x = -31f; x <= -24f; x += 3f)
            {
                // spec_farm_scene_keyart_visual_corrections_v1: pular o trecho ao SUL do lago
                // (x[4,30]) — senao esta fileira bloqueia o anel andavel recem-aberto entre o lago
                // (borda sul agora y-18) e a parede do mapa (y-22): "dar a volta no lago".
                if (x >= 4f && x <= 30f) continue;
                CreateTree(parent.transform, index++, new Vector3(x, -21f, 0f), treeData, inventoryManager);
            }

            // spec_farm_scene_keyart_visual_corrections_v1: borda LESTE (x=31) REMOVIDA — plantava
            // pinheiros DENTRO do footprint da casa (tree em (31,8)/(31,12) caia em House x[24.5,31.5]
            // y[6,12]) e encostava nos crafts (y=-4) e na estufa, lendo como arvore "dentro" dos
            // predios. A borda leste ja e delimitada pelo rio/lago + limite do mapa; nao precisa de
            // treeline. A borda SUL (acima) permanece.
        }

        // v7 FASE 3: ~12 pedras no miolo central (x[-17,15] y[-14,15]).
        // Usa FarmResourceInteractable tipo Rock como placeholder visual + coleta.
        private static void CreateMioloPedras(GameObject treesParent, InventoryManager inventoryManager)
        {
            var debrisParent = treesParent.transform.parent != null
                ? treesParent.transform.parent.gameObject
                : null;
            // Cria parent separado para pedras do miolo
            var pedraParent = new GameObject("MioloDebris_Pedras");
            pedraParent.transform.position = Vector3.zero;

            // 12 pedras no miolo (x[-17,15] y[-14,15]) — evitar lago/rio/construcoes/montanha
            var posPedras = new[]
            {
                new Vector3(-30.0f, -10.0f, 0f),
                new Vector3(-27.6f, -10.0f, 0f),
                new Vector3(-25.2f, -10.0f, 0f),
                new Vector3(-22.8f, -10.0f, 0f),
                new Vector3(-20.4f, -10.0f, 0f),
                new Vector3(-30.0f, -7.8f, 0f),
                new Vector3(-27.6f, -7.8f, 0f),
                new Vector3(-25.2f, -7.8f, 0f),
                new Vector3(-22.8f, -7.8f, 0f),
                new Vector3(-20.4f, -7.8f, 0f),
                new Vector3(-30.0f, -5.6f, 0f),
                new Vector3(-27.6f, -5.6f, 0f),
            };
            foreach (var pos in posPedras)
            {
                CreateRockResource(pedraParent.transform, inventoryManager, pos);
            }
        }

        // v7 FASE 3: ~10 moitas/mato no miolo central — placeholder visual usando ForagePoint.
        private static void CreateMioloMoitas(GameObject treesParent, InventoryManager inventoryManager)
        {
            var moitaParent = new GameObject("MioloDebris_Moitas");
            moitaParent.transform.position = Vector3.zero;

            // 10 moitas no miolo — IDs distintos dos forage da borda oeste (farm_forage_07..16)
            var posMoitas = new[]
            {
                new Vector3(-25.2f, -5.6f, 0f),
                new Vector3(-22.8f, -5.6f, 0f),
                new Vector3(-20.4f, -5.6f, 0f),
                new Vector3(-30.0f, -3.4f, 0f),
                new Vector3(-27.6f, -3.4f, 0f),
                new Vector3(-25.2f, -3.4f, 0f),
                new Vector3(-22.8f, -3.4f, 0f),
                new Vector3(-20.4f, -3.4f, 0f),
                new Vector3(-30.0f, -1.2f, 0f),
                new Vector3(-27.6f, -1.2f, 0f),
            };
            for (var i = 0; i < posMoitas.Length; i++)
            {
                // farm_forage_07..16 — IDs distintos dos 6 da borda oeste
                CreateForagePoint(moitaParent.transform, $"farm_forage_{(i + 7):00}", posMoitas[i]);
            }
        }

        // v5: boost visual das arvores do bosque NO (spec_farm_scene_relayout_v4 §15.3 item 5).
        // Multiplica o TreeScale por este fator para que o bosque fique visivelmente mais denso.
        // spec_farm_scene_keyart_visual_corrections_v1: altura-alvo do canopy da arvore em unidades
        // de mundo (~tiles). A arte nova ja e ~4u nativa; escalamos por esta altura em vez de por um
        // multiplicador cego, para as arvores lerem como na keyart (nao dominarem o mapa).
        private const float TreeVisualTargetHeight = 4.6f;

        // spec_farm_scene_keyart_visual_corrections_v1 Fase E (código): a keyart é dominada por
        // pinheiros no bosque oeste, com macieiras nas clareiras. Ciclo de 8 ponderado em vez de
        // 1:1:1:1 — pinheiro aparece o dobro das outras especies (bosque oeste = indices 0-39,
        // onde este peso realmente e visivel); miolo/perimetro seguem o mesmo ciclo por simplicidade
        // (sem sistema de bioma novo — reusa o indice existente, so muda a tabela).
        private static readonly string[] TreeSpeciesWeightedCycle =
        {
            "tree_pine", "tree_pine", "tree_oak", "tree_pine",
            "tree_pine", "tree_apple", "tree_pine", "tree_pine"
        };

        private static TreeNode CreateTree(
            Transform parent,
            int treeIndex,
            Vector3 position,
            TreeDataSO treeData,
            InventoryManager inventoryManager)
        {
            // Fase B: nunca materializar arvore sobre o poligono real de agua (Lake/River) + buffer.
            if (FarmDecorationPlanner.IsOverWater(new Vector2(position.x, position.y)))
            {
                Debug.LogWarning($"CreateTree: TreeNode_{treeIndex:00} at {position} skipped — position is over water.");
                return null;
            }

            var treeObject = new GameObject($"TreeNode_{treeIndex:00}");
            treeObject.transform.SetParent(parent);
            treeObject.transform.position = position;

            var spriteRenderer = treeObject.AddComponent<SpriteRenderer>();
            // Varia a especie por indice (ciclo ponderado — pinheiro em dobro, fiel a keyart).
            var treeSpecies = TreeSpeciesWeightedCycle[treeIndex % TreeSpeciesWeightedCycle.Length];
            var treeSprite = treeSpecies == "tree_pine" || treeSpecies == "tree_oak"
                ? GetFarmResourceTreeSprite(treeSpecies) : WorldSpriteLibrary.Tree(treeSpecies);
            spriteRenderer.sprite = treeSprite != null ? treeSprite : GetBuiltinSprite();
            spriteRenderer.color = treeSprite != null ? Color.white : new Color(0.24f, 0.48f, 0.22f);
            spriteRenderer.sortingOrder = 0;
            spriteRenderer.spriteSortPoint = SpriteSortPoint.Pivot;
            TrySetSortingLayer(spriteRenderer, "World", spriteRenderer.sortingOrder);

            // spec_farm_scene_keyart_visual_corrections_v1: a arte nova de arvore ja e grande
            // nativamente (~4u de altura a 128 PPU). O antigo TreeScale(3) x boost(1.35) = ~4x
            // produzia arvores de ~15 tiles que engoliam o mapa. Agora escalamos por ALTURA-ALVO
            // (robusto ao tamanho da arte): canopy ~ TreeVisualTargetHeight tiles, como na keyart.
            var treeScale = 1f;
            if (treeSprite != null)
            {
                var nativeHeight = treeSprite.rect.size.y / treeSprite.pixelsPerUnit;
                if (nativeHeight > 0.01f)
                {
                    treeScale = (TreeVisualTargetHeight + ((treeIndex * 13) % 9) * 0.19f) / nativeHeight;
                    if (treeSpecies == "tree_oak") treeScale *= 0.8f;
                }
            }
            treeObject.transform.localScale = new Vector3(treeScale, treeScale, 1f);

            if (spriteRenderer.sprite == null)
            {
                Debug.LogWarning($"{treeObject.name} placeholder SpriteRenderer was created without a sprite. Replace it with tree art in a future art PR.");
            }

            var collider = treeObject.AddComponent<BoxCollider2D>();
            collider.isTrigger = false;
            // spec_farm_scene_keyart_visual_corrections_v1: collider so no TRONCO (caixa baixa no
            // centro-base), nao na copa inteira — antes FitBoxColliderToOpaqueSprite cobria toda a
            // folhagem, entao o jogador esbarrava a metros do tronco e nao conseguia andar por entre
            // as arvores. Agora a copa e so visual (Y-sort) e a colisao e o tronco.
            FitTreeTrunkCollider(collider, spriteRenderer);

            var treeNode = treeObject.AddComponent<TreeNode>();
            var serializedTree = new SerializedObject(treeNode);
            SetReference(serializedTree, "_treeData", treeData);
            SetReference(serializedTree, "_inventoryManager", inventoryManager);
            SetReference(serializedTree, "_spriteRenderer", spriteRenderer);
            serializedTree.ApplyModifiedPropertiesWithoutUndo();

            // Broadleaf highlights are warmer than the conifers; a farm-local tint balances the meadow palette.
            var healthyTint = treeSpecies == "tree_pine" ? Color.white : new Color(0.9f, 0.94f, 0.85f);
            treeNode.Configure(treeIndex, treeData, inventoryManager, spriteRenderer, healthyTint: healthyTint);
            EditorUtility.SetDirty(treeNode);
            return treeNode;
        }

        private static Sprite GetFarmResourceTreeSprite(string species)
        {
            // Persistent sprite slices align the visible trunk with existing resource roots.
            //32PPU keeps root scales in the existing contract; PNGs and other scenes stay intact.
            var pine = species == "tree_pine";
            var path = "Assets/_Game/Art/Generated/World/trees/" + species + "_keyart_v4_resource.asset";
            var existing = AssetDatabase.LoadAssetAtPath<Sprite>(path);
            if (existing != null) return existing;
            var source = pine ? WorldSpriteLibrary.Tree("tree_pine_keyart_v4")
                : WorldSpriteLibrary.Foliage("tree_keyart_v4_01");
            if (source == null) throw new System.InvalidOperationException("Missing farm resource tree source: " + species);
            var rect = pine ? new Rect(10f, 23f, 66f, 117f) : new Rect(19f, 8f, 84f, 105f);
            var pivot = pine ? new Vector2(0.5f, 0f) : new Vector2(40f / 84f, 3f / 105f);
            var sprite = Sprite.Create(source.texture, rect, pivot, 32f, 0, SpriteMeshType.FullRect);
            sprite.name = species + "_keyart_v4_resource";
            AssetDatabase.CreateAsset(sprite, path);
            return sprite;
        }

        private static void FitBoxColliderToOpaqueSprite(BoxCollider2D collider, SpriteRenderer spriteRenderer)
        {
            if (collider == null || spriteRenderer == null || spriteRenderer.sprite == null)
            {
                Debug.LogWarning("FitBoxColliderToOpaqueSprite: cannot fit collider — collider, renderer, or sprite is null.");
                return;
            }

            if (!SpriteOpaqueBoundsUtility.TryGetOpaqueLocalBounds(spriteRenderer.sprite, 0.05f, out var localBounds))
            {
                Debug.LogWarning($"FitBoxColliderToOpaqueSprite: could not determine bounds for '{spriteRenderer.sprite.name}'.");
                return;
            }

            collider.size   = new Vector2(localBounds.size.x, localBounds.size.y);
            collider.offset = new Vector2(localBounds.center.x, localBounds.center.y);
        }

        // spec_farm_scene_keyart_visual_corrections_v1: collider de TRONCO para arvore — caixa baixa
        // e estreita no centro-base do sprite (nao a copa). Valores em unidades LOCAIS (o transform da
        // arvore aplica o treeScale por cima). Assim o jogador anda colado/atras da arvore e a copa
        // vira so profundidade visual (Y-sort por pivot).
        private static void FitTreeTrunkCollider(BoxCollider2D collider, SpriteRenderer spriteRenderer)
        {
            if (collider == null || spriteRenderer == null || spriteRenderer.sprite == null)
            {
                Debug.LogWarning("FitTreeTrunkCollider: cannot fit collider — collider, renderer, or sprite is null.");
                return;
            }

            if (!SpriteOpaqueBoundsUtility.TryGetOpaqueLocalBounds(spriteRenderer.sprite, 0.05f, out var localBounds))
            {
                Debug.LogWarning($"FitTreeTrunkCollider: could not determine bounds for '{spriteRenderer.sprite.name}'.");
                return;
            }

            // Tronco ~24% da largura da copa, ~16% da altura, encostado na base do sprite.
            var trunkWidth = localBounds.size.x * 0.24f;
            var trunkHeight = localBounds.size.y * 0.16f;
            var baseY = localBounds.center.y - localBounds.size.y * 0.5f;
            collider.size = new Vector2(trunkWidth, trunkHeight);
            collider.offset = new Vector2(localBounds.center.x, baseY + trunkHeight * 0.5f);
        }

        private static void FitLakeBlockingCollider(BoxCollider2D collider, SpriteRenderer spriteRenderer)
        {
            const float lakeColliderScale = 0.92f;
            if (collider == null || spriteRenderer == null || spriteRenderer.sprite == null)
            {
                collider.size = new Vector2(0.92f, 0.92f);
                return;
            }

            var sprite = spriteRenderer.sprite;
            var spriteSize = sprite.rect.size / sprite.pixelsPerUnit;
            var fitSize = spriteSize * lakeColliderScale;
            collider.size = new Vector2(fitSize.x, fitSize.y);
        }

        private static void CreateMainCamera(Transform playerTransform)
        {
            var cameraObject = new GameObject("Main Camera");
            cameraObject.tag = "MainCamera";
            cameraObject.transform.position = new Vector3(0f, 0f, -10f);

            var camera = cameraObject.AddComponent<UnityEngine.Camera>();
            camera.orthographic = true;
            camera.transparencySortMode = TransparencySortMode.CustomAxis;
            camera.transparencySortAxis = Vector3.up;
            cameraObject.AddComponent<CindarsHope.Camera.CameraTransparencySort2D>();
            camera.orthographicSize = 8.5f; // calibrate in Play Mode with CameraScaleConfigSO
            camera.clearFlags = CameraClearFlags.SolidColor;
            camera.backgroundColor = new Color(0.627451f, 0.5772549f, 0.4329412f);

            var cameraFollow = cameraObject.AddComponent<CindarsHope.Camera.CameraFollow2D>();
            var serializedFollow = new SerializedObject(cameraFollow);
            SetReference(serializedFollow, "_target", playerTransform);
            serializedFollow.FindProperty("_snapOnStart").boolValue = true;
            serializedFollow.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(cameraFollow);
        }

        private static void SetReference(SerializedObject serializedObject, string propertyName, Object value)
        {
            var property = serializedObject.FindProperty(propertyName);
            if (property == null)
            {
                Debug.LogWarning($"Serialized field '{propertyName}' was not found on '{serializedObject.targetObject.name}'.");
                return;
            }

            property.objectReferenceValue = value;
        }

        // fable_12 — abrigos de animais na Zone_Construction (-1.0, 9.0; 6.0×3.0). Coop_01 (galinhas,
        // cap. 4) e Barn_01 (cabra/vaca, cap. 4). Cada abrigo tem visual composto (corpo+telhado+porta)
        // e uma porta interativa (AnimalReleaseHandler) com cercado (bounds de wander). O registry é o
        // singleton de runtime (FarmAnimalRuntimeBootstrap) — o handler resolve via Instance; o
        // InventoryManager é wired por referência (sem GameObject.Find).
        private static void CreateAnimalHousings(InventoryManager inventoryManager)
        {
            var parent = new GameObject("FarmAnimalHousings");
            parent.transform.position = Vector3.zero;

            // v7: construcoes na BORDA SUL (spec_farm_scene_relayout_v4 §15.5 v7).
            // Coords 64x44: Coop_01 (-22,-19) 6x3, Barn_01 (-13,-19) 7x4.
            CreateAnimalHousing(
                parent.transform, inventoryManager,
                "Coop_01", "coop_01", AnimalHousingBuildingType.Coop, 4,
                new Vector3(FarmLevel1LayoutContract.CoopX, FarmLevel1LayoutContract.CoopY, 0f), new Color(0.78f, 0.66f, 0.42f));

            CreateAnimalHousing(
                parent.transform, inventoryManager,
                "Barn_01", "barn_01", AnimalHousingBuildingType.Barn, 4,
                new Vector3(FarmLevel1LayoutContract.BarnX, FarmLevel1LayoutContract.BarnY, 0f), new Color(0.62f, 0.34f, 0.28f));
        }

        private static void CreateAnimalHousing(
            Transform parent,
            InventoryManager inventoryManager,
            string objectName,
            string housingId,
            AnimalHousingBuildingType housingType,
            int capacity,
            Vector3 position,
            Color bodyColor)
        {
            var root = new GameObject(objectName);
            root.transform.SetParent(parent);
            root.transform.position = position;

            // Sprite bespoke unico (substitui corpo+telhado+porta esticados) — coop ou barn conforme
            // housingType. Escala aplicada num child "Visual" (root fica em scale 1) para nao afetar
            // o BoxCollider2D do root. Collider/AnimalReleaseHandler permanecem no root, sem mudanca.
            var housingVisual = new GameObject("Visual");
            housingVisual.transform.SetParent(root.transform);
            housingVisual.transform.localPosition = Vector3.zero;
            var housingSpriteName = housingType == AnimalHousingBuildingType.Coop ? "coop_keyart_v4" : "barn_keyart_v4";
            var housingTargetHeight = housingType == AnimalHousingBuildingType.Coop
                ? FarmSceneCompositionContract.CoopVisualTargetHeight : FarmSceneCompositionContract.BarnVisualTargetHeight;
            var housingSr = housingVisual.AddComponent<SpriteRenderer>();
            var housingSprite = WorldSpriteLibrary.Building(housingSpriteName);
            housingSr.sprite = housingSprite != null ? housingSprite : GetBuiltinSprite();
            housingSr.color = housingSprite != null ? Color.white : bodyColor;
            housingSr.sortingOrder = 0;
            housingSr.spriteSortPoint = SpriteSortPoint.Pivot;
            TrySetSortingLayer(housingSr, "World", 0);
            if (housingSprite != null)
            {
                var isCoop = housingType == AnimalHousingBuildingType.Coop;
                ApplyKnownOpaqueHeightScale(housingVisual.transform, housingSprite, housingTargetHeight,
                    isCoop ? 91f / 146f : 126f / 166f);
                AlignSpriteSupport(housingVisual.transform, housingSprite, root.transform.position,
                    isCoop ? new Vector2(57f, 51f) : new Vector2(63f, 35f));
            }
            else
            {
                housingVisual.transform.localScale = new Vector3(2.0f, 1.4f, 1f);
            }

            var col = root.AddComponent<BoxCollider2D>();
            col.isTrigger = true;
            col.size = new Vector2(2.2f, 1.8f);

            CreateBuildingBase(root.transform, "SolidBase", new Vector2(0f, 1f),
                new Vector2(housingType == AnimalHousingBuildingType.Coop ? 3.2f : 4.3f, 1.2f));

            var releaseHandler = root.AddComponent<AnimalReleaseHandler>();
            releaseHandler.Configure(housingId, housingType, capacity, null, inventoryManager);
            var chickenMotion = AssetDatabase.LoadAssetAtPath<CindarsHope.Farm.Animals.AnimalMotionProfileSO>(
                CindarsHope.Editor.Farm.FarmAnimalMotionAuthoring.ChickenProfilePath);
            var cowMotion = AssetDatabase.LoadAssetAtPath<CindarsHope.Farm.Animals.AnimalMotionProfileSO>(
                CindarsHope.Editor.Farm.FarmAnimalMotionAuthoring.CowProfilePath);
            var sheepMotion = AssetDatabase.LoadAssetAtPath<CindarsHope.Farm.Animals.AnimalMotionProfileSO>(
                CindarsHope.Editor.Farm.FarmAnimalMotionAuthoring.SheepProfilePath);
            var goatMotion = AssetDatabase.LoadAssetAtPath<CindarsHope.Farm.Animals.AnimalMotionProfileSO>(
                CindarsHope.Editor.Farm.FarmAnimalMotionAuthoring.GoatProfilePath);
            releaseHandler.SetMotionProfiles(chickenMotion, cowMotion, sheepMotion, goatMotion);
            if (housingType == AnimalHousingBuildingType.Coop)
                releaseHandler.SetPenBounds(new Vector2(-0.4f, -2.6f), new Vector2(2.2f, -1.0f));
            else
                releaseHandler.SetPenBounds(new Vector2(-2.4f, -3.4f), new Vector2(1.1f, -1.3f));
        }

        // fable_55: 2 estações de processamento físicas (queijaria/barril) + estufa mínima com 4
        // canteiros. Superfície de job única = FarmProcessingStationService (por dias). Refs
        // serializadas; sem GameObject.Find. Estufa = zona pequena sempre presente (decisão Fase 0).
        private static void CreateProcessingAndGreenhouse(InventoryManager inventoryManager, StaminaManager staminaManager)
        {
            var root = new GameObject("FarmProcessing");
            root.transform.position = Vector3.zero;

            // Serviço dono dos jobs (DontDestroyOnLoad via singleton em runtime).
            var serviceObject = new GameObject("FarmProcessingStationService");
            serviceObject.transform.SetParent(root.transform);
            var service = serviceObject.AddComponent<CindarsHope.Farm.Processing.FarmProcessingStationService>();
            var serializedService = new SerializedObject(service);
            serializedService.FindProperty("_inventoryManager").objectReferenceValue = inventoryManager;
            serializedService.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(service);

            // v7: Queijaria e Barril de Vinho na BORDA SUL (spec_farm_scene_relayout_v4 §15.5 v7).
            // Coords 64x44: CheesePress (-28,-19), WineBarrel (-8,-19).
            CreateProcessingStation(
                root.transform, service,
                "Station_CheesePress", "Queijaria",
                CindarsHope.Farm.Processing.ProcessingRecipeCatalog.StationCheesePressId,
                new Vector3(FarmLevel1LayoutContract.ProcessingAX, FarmLevel1LayoutContract.ProcessingAY, 0f), new Color(0.92f, 0.86f, 0.55f));

            // Estacao 2 — Barril de Vinho.
            CreateProcessingStation(
                root.transform, service,
                "Station_WineBarrel", "Barril de Vinho",
                CindarsHope.Farm.Processing.ProcessingRecipeCatalog.StationWineBarrelId,
                new Vector3(FarmLevel1LayoutContract.ProcessingBX, FarmLevel1LayoutContract.ProcessingBY, 0f), new Color(0.55f, 0.18f, 0.22f));

            CreateGreenhouse(root.transform, inventoryManager, staminaManager);
        }

        private static void CreateBuildingBase(Transform parent, string name, Vector2 offset, Vector2 size)
        {
            var body = new GameObject(name);
            body.transform.SetParent(parent, false);
            body.transform.localPosition = offset;
            CindarsHope.Editor.Physics.GenerateGameplayPhysicsLayers.TryAssignLayer(
                body, CindarsHope.Editor.Physics.GenerateGameplayPhysicsLayers.WorldSolid);
            body.AddComponent<BoxCollider2D>().size = size;
        }

        private static void CreateBuildingBaseWorldSpace(Transform parent, string name, Vector2 worldOffset, Vector2 worldSize)
        {
            var scale = parent.lossyScale;
            if (Mathf.Abs(scale.x) <= 0.0001f || Mathf.Abs(scale.y) <= 0.0001f)
                throw new System.InvalidOperationException("Cannot create building base under zero scale: " + parent.name);
            CreateBuildingBase(parent, name,
                new Vector2(worldOffset.x / scale.x, worldOffset.y / scale.y),
                new Vector2(worldSize.x / Mathf.Abs(scale.x), worldSize.y / Mathf.Abs(scale.y)));
        }

        private static void CreateProcessingStation(
            Transform parent,
            CindarsHope.Farm.Processing.FarmProcessingStationService service,
            string objectName,
            string displayName,
            string stationId,
            Vector3 position,
            Color bodyColor)
        {
            var obj = new GameObject(objectName);
            obj.transform.SetParent(parent);
            obj.transform.position = position;
            obj.transform.localScale = new Vector3(1.2f, 1.2f, 1f);

            // Cheese hut (queijaria) ou barrel shed (barril de vinho), detectado pelo nome do objeto.
            var isCheeseStation = objectName.Contains("Cheese");
            var processingSpriteName = isCheeseStation ? "cheese_shed_keyart_v4" : "wine_shed_keyart_v4";
            var visual = new GameObject("Visual");
            visual.transform.SetParent(obj.transform, false);
            var sr = visual.AddComponent<SpriteRenderer>();
            var processingSprite = WorldSpriteLibrary.Building(processingSpriteName);
            sr.sprite = processingSprite != null ? processingSprite : GetBuiltinSprite();
            sr.color = processingSprite != null ? Color.white : bodyColor;
            sr.sortingOrder = 0;
            sr.spriteSortPoint = SpriteSortPoint.Pivot;
            TrySetSortingLayer(sr, "World", 0);
            if (processingSprite != null)
            {
                // Keep the functional root and its trigger at their previous scale.
                ApplyUniformBespokeScale(obj.transform,
                    WorldSpriteLibrary.Building(isCheeseStation ? "cheese_hut" : "barrel_shed"), 5.5f);
                ApplyKnownOpaqueHeightScale(visual.transform, processingSprite,
                    FarmSceneCompositionContract.SouthProcessingVisualTargetHeight,
                    isCheeseStation ? 124f / 149f : 128f / 154f);
                AlignSpriteSupport(visual.transform, processingSprite, obj.transform.position,
                    isCheeseStation ? new Vector2(54f, 16f) : new Vector2(62f, 16f));
            }

            var col = obj.AddComponent<BoxCollider2D>();
            col.isTrigger = true;
            col.size = new Vector2(1.4f, 1.4f);

            CreateBuildingBaseWorldSpace(obj.transform, "SolidBase", new Vector2(0f, 0.8f),
                new Vector2(isCheeseStation ? 3.2f : 3.5f, 1.1f));

            var interactable = obj.AddComponent<CindarsHope.Farm.Processing.ProcessingStationInteractable>();
            var serializedInteractable = new SerializedObject(interactable);
            serializedInteractable.FindProperty("_stationId").stringValue = stationId;
            serializedInteractable.FindProperty("_service").objectReferenceValue = service;
            serializedInteractable.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(interactable);

            if (sr.sprite == null)
            {
                Debug.LogWarning($"{objectName} ({displayName}) placeholder SpriteRenderer created without sprite. Replace with station art in a future art PR.");
            }
        }

        // Estufa mínima: zona pequena sempre presente com 4 canteiros FarmPlot registrados no
        // GreenhouseRuntimeHost (instancia o GreenhouseContextProvider órfão). Os canteiros usam
        // índices 200+ (não colidem com os iniciais 0..23 nem com os lotes 100+).
        private static void CreateGreenhouse(Transform parent, InventoryManager inventoryManager, StaminaManager staminaManager)
        {
            var seedDatabase = AssetDatabase.LoadAssetAtPath<SeedDatabaseSO>(SeedDatabasePath);

            var greenhouseRoot = new GameObject("Greenhouse");
            greenhouseRoot.transform.SetParent(parent);
            // spec_farm_scene_keyart_visual_corrections_v1: a posicao (30.5,3) ficava espremida entre a
            // casa e a borda leste do mapa (x=32) E atras dos pinheiros do perimetro leste — "num lugar
            // que nao faz sentido". Nova posicao: ao lado OESTE da casa, na faixa limpa entre o rio
            // (borda direita ~x17.5 em y8) e a casa (borda esquerda x24.5), mesma latitude da casa —
            // le como "casa + estufa" voltadas pro campo. Footprint sincronizado em
            // FarmSceneSpatialContract.Greenhouse (x[19,24] y[5.75,10.25]).
            greenhouseRoot.transform.position = new Vector3(23.2f, 12.8f, 0f);

            // Piso/estrutura da estufa (visual placeholder translúcido).
            var floor = new GameObject("GreenhouseFloor");
            floor.transform.SetParent(greenhouseRoot.transform);
            floor.transform.localPosition = new Vector3(0f, -2f, 0f);
            floor.transform.localScale = new Vector3(5f, 4f, 1f);
            var floorSr = floor.AddComponent<SpriteRenderer>();
            var greenhouseSprite = WorldSpriteLibrary.Building("greenhouse_keyart_v4");
            floorSr.sprite = greenhouseSprite != null ? greenhouseSprite : GetBuiltinSprite();
            floorSr.color = greenhouseSprite != null ? Color.white : new Color(0.70f, 0.90f, 0.80f, 0.45f);
            floorSr.sortingOrder = 0;
            floorSr.spriteSortPoint = SpriteSortPoint.Pivot;
            TrySetSortingLayer(floorSr, "World", floorSr.sortingOrder);
            ApplyKnownOpaqueHeightScale(floor.transform, greenhouseSprite,
                FarmSceneCompositionContract.GreenhouseVisualTargetHeight, 142f / 158f);
            AlignSpriteSupport(floor.transform, greenhouseSprite, new Vector3(22.8f, 10.2f, 0f), new Vector2(58f, 10f));

            // Physical bases and the tilling exception share the same exact usable interior.
            var interior = FarmSettlementPhysicsContract.GreenhouseInteriorBounds;
            var thickness = FarmSettlementPhysicsContract.GreenhouseSideBaseThickness;
            var sideHeight = interior.height + thickness;
            var sideY = interior.yMin + sideHeight * 0.5f;
            CreateContractSolidBase(greenhouseRoot.transform, "SolidWestBase", new FarmSolidRect("GreenhouseWest",
                new Vector2(interior.xMin - thickness * 0.5f, sideY), new Vector2(thickness, sideHeight)));
            CreateContractSolidBase(greenhouseRoot.transform, "SolidEastBase", new FarmSolidRect("GreenhouseEast",
                new Vector2(interior.xMax + thickness * 0.5f, sideY), new Vector2(thickness, sideHeight)));
            CreateContractSolidBase(greenhouseRoot.transform, "SolidNorthBase", new FarmSolidRect("GreenhouseNorth",
                new Vector2(interior.center.x, interior.yMax + thickness * 0.5f), new Vector2(interior.width + thickness, thickness)));

            GreenhouseRevealWiring.Configure(greenhouseRoot.transform, floorSr);

            const int greenhouseBaseIndex = 200;
            var plotIds = new string[4];
            const float spacing = 1.2f;
            var origin = greenhouseRoot.transform.position + new Vector3(-0.9f, 0.8f, 0f);
            for (var i = 0; i < 4; i++)
            {
                var x = i % 2;
                var y = i / 2;
                var plotIndex = greenhouseBaseIndex + i;
                var pos = origin + new Vector3(x * spacing, -y * spacing, 0f);
                var plot = CreateFarmPlot(greenhouseRoot.transform, plotIndex, pos, inventoryManager, seedDatabase, staminaManager);
                plotIds[i] = plot.PlotId; // "plot_200".."plot_203"
            }

            // Host instancia o GreenhouseContextProvider e registra os 4 canteiros (refs do gerador).
            var hostObject = new GameObject("GreenhouseRuntimeHost");
            hostObject.transform.SetParent(greenhouseRoot.transform);
            var host = hostObject.AddComponent<CindarsHope.Farm.Watering.GreenhouseRuntimeHost>();
            var serializedHost = new SerializedObject(host);
            var idsProperty = serializedHost.FindProperty("_greenhousePlotIds");
            idsProperty.arraySize = plotIds.Length;
            for (var i = 0; i < plotIds.Length; i++)
            {
                idsProperty.GetArrayElementAtIndex(i).stringValue = plotIds[i];
            }
            serializedHost.FindProperty("_unlockedByDefault").boolValue = true;
            serializedHost.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(host);
        }

        private static Sprite GetBuiltinSprite()
        {
            var sprite = AssetDatabase.GetBuiltinExtraResource<Sprite>(BuiltinSpritePath);
            if (sprite == null)
            {
                Debug.LogWarning($"Builtin placeholder sprite not found at '{BuiltinSpritePath}'. Player and Ground will need a sprite assigned manually or by a future art PR.");
            }

            return sprite;
        }

        private static void TrySetSortingLayer(SpriteRenderer renderer, string layerName, int fallbackOrder)
            => SceneSortingLayerHelper.TrySetSortingLayer(renderer, layerName, fallbackOrder);

        // Bespoke world-sprite wiring (art PR): sprites bespoke tem tamanho nativo variado (PPU 128).
        // Escala uniforme (sem distorcer) pela altura-alvo em unidades de mundo, a partir do
        // bounds do sprite (nao depende da escala atual do transform). Overscreve a escala existente
        // do mesmo jeito que CreatePlayer ja faz para o sprite pixel art do player (linha ~466).
        private static void ApplyUniformBespokeScale(Transform target, Sprite bespokeSprite, float targetHeightUnits)
        {
            if (bespokeSprite == null) return;
            var nativeHeight = bespokeSprite.bounds.size.y;
            if (nativeHeight <= 0.0001f) return;
            var scale = targetHeightUnits / nativeHeight;
            target.localScale = new Vector3(scale, scale, 1f);
        }

        private static void ApplyUniformOpaqueHeightScale(Transform target, Sprite sprite, float targetWorldHeight)
        {
            if (target == null || sprite == null) return;
            if (!SpriteOpaqueBoundsUtility.TryGetOpaqueLocalBounds(sprite, 0.05f, out var opaqueBounds) ||
                opaqueBounds.size.y <= 0.0001f)
                throw new System.InvalidOperationException("Cannot measure visible building pixels: " + sprite.name);
            var parentScale = target.parent != null ? Mathf.Abs(target.parent.lossyScale.y) : 1f;
            if (parentScale <= 0.0001f) throw new System.InvalidOperationException("Invalid building parent scale: " + target.name);
            var scale = targetWorldHeight / (opaqueBounds.size.y * parentScale);
            target.localScale = new Vector3(scale, scale, 1f);
        }

        private static void CreateContractSolidBase(Transform parent, string name, FarmSolidRect body)
        {
            var localCenter = parent.InverseTransformPoint(body.Center);
            CreateBuildingBase(parent, name, localCenter, new Vector2(body.Size.x / parent.lossyScale.x, body.Size.y / parent.lossyScale.y));
        }

        private static void ApplyKnownOpaqueHeightScale(Transform visual, Sprite sprite, float worldHeight, float opaqueRatio)
        {
            // Ratios are measured from the authored PNG alpha, independent of runtime Read/Write.
            var scale = worldHeight / (sprite.bounds.size.y * opaqueRatio);
            visual.localScale = new Vector3(scale / visual.parent.lossyScale.x, scale / visual.parent.lossyScale.y, 1f);
        }

        private static void AlignSpriteSupport(Transform visual, Sprite sprite, Vector3 worldSupport, Vector2 sourcePixelSupport)
        {
            var localSupport = sprite.bounds.min + new Vector3(sourcePixelSupport.x / sprite.pixelsPerUnit,
                sourcePixelSupport.y / sprite.pixelsPerUnit, 0f);
            visual.position = worldSupport - Vector3.Scale(localSupport, visual.lossyScale);
        }

        private static void CreateSceneRuntimeInstaller(
            FarmPlotRegistry farmPlotRegistry,
            TreeRegistry treeRegistry,
            ItemPickupRegistry itemPickupRegistry,
            Transform playerTransform,
            GameBootstrap bootstrap)
        {
            var installerObject = new GameObject("SceneRuntimeReferences");
            var installer = installerObject.AddComponent<FarmSceneRuntimeReferenceInstaller>();

            var serializedInstaller = new SerializedObject(installer);

            var farmPlots = Object.FindObjectsByType<FarmPlot>();
            var farmPlotsProperty = serializedInstaller.FindProperty("_farmPlots");
            if (farmPlotsProperty != null)
            {
                farmPlotsProperty.arraySize = farmPlots.Length;
                for (int i = 0; i < farmPlots.Length; i++)
                {
                    farmPlotsProperty.GetArrayElementAtIndex(i).objectReferenceValue = farmPlots[i];
                }
            }

            var treeNodes = Object.FindObjectsByType<TreeNode>();
            var treeNodesProperty = serializedInstaller.FindProperty("_treeNodes");
            if (treeNodesProperty != null)
            {
                treeNodesProperty.arraySize = treeNodes.Length;
                for (int i = 0; i < treeNodes.Length; i++)
                {
                    treeNodesProperty.GetArrayElementAtIndex(i).objectReferenceValue = treeNodes[i];
                }
            }

            var fishingSpots = Object.FindObjectsByType<FishingSpot>();
            var fishingSpot = fishingSpots.Length > 0 ? fishingSpots[0] : null;
            SetReference(serializedInstaller, "_fishingSpot", fishingSpot);

            SetReference(serializedInstaller, "_seedShopPoint", null);
            SetReference(serializedInstaller, "_sellAllPoint", null);

            var craftingPoints = Object.FindObjectsByType<CraftingPoint>();
            var craftingPoint = craftingPoints.Length > 0 ? craftingPoints[0] : null;
            SetReference(serializedInstaller, "_craftingPoint", craftingPoint);

            SetReference(serializedInstaller, "_farmPlotRegistry", farmPlotRegistry);
            SetReference(serializedInstaller, "_treeRegistry", treeRegistry);
            SetReference(serializedInstaller, "_itemPickupRegistry", itemPickupRegistry);
            SetReference(serializedInstaller, "_playerTransform", playerTransform);

            serializedInstaller.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(installer);
        }

        // WAVE_INTEGRATION_06: Farm resource interactables (Tree, Rock).
        // LakeFishing uses existing FishingSpot at (7.8, -2.8) which already implements IInteractable.
        // Tree/Rock adapters remain TODO_INTEGRATION_NOT_FINAL — for smoke validation only.
        // fable_54: Forage is now FINAL — CreateForagePoints wires ForagePointInteractable to
        // FarmForageRuntimeService (seasonal forage). Tree/Rock final wiring is still pending.
        // ─── Cave entrance (WAVE16 wiring, now automated by the generator) ───
        // Visible cave mouth on Zone_CaveEntrance with a CaveEntranceInteractable that
        // routes FarmScene → CaveScene via SceneTransitionRouter. Closes DEBT-SCENE
        // "CaveEntranceInteractable not placed" from the WAVE22 backlog.
        private static void CreateCaveEntrance()
        {
            var entrance = new GameObject("CaveEntrance");
            // v7: canto NO da montanha embutida — MAIOR ~5x4 (spec_farm_scene_relayout_v4 §15.5 v7).
            // Exterior cave anchor follows FarmLevel1LayoutContract.
            entrance.transform.position = new Vector3(FarmLevel1LayoutContract.CaveEntranceX, FarmLevel1LayoutContract.CaveEntranceY, 0f);

            // Sprite bespoke unico (substitui RockFrame+CaveMouth esticados). Escala aplicada num
            // child "Visual" (entrance fica em scale 1) para nao afetar o BoxCollider2D/trigger do root.
            var caveVisual = new GameObject("Visual");
            caveVisual.transform.SetParent(entrance.transform);
            caveVisual.transform.localPosition = Vector3.zero;
            var caveSprite = WorldSpriteLibrary.Prop("cave_entrance");
            var caveRenderer = caveVisual.AddComponent<SpriteRenderer>();
            caveRenderer.sprite = caveSprite != null ? caveSprite : GetBuiltinSprite();
            caveRenderer.color = caveSprite != null ? Color.white : new Color(0.36f, 0.33f, 0.3f);
            caveRenderer.sortingOrder = 0;
            caveRenderer.spriteSortPoint = SpriteSortPoint.Pivot;
            TrySetSortingLayer(caveRenderer, "World", caveRenderer.sortingOrder);
            if (caveSprite != null)
            {
                ApplyKnownOpaqueHeightScale(caveVisual.transform, caveSprite, FarmEntrancePhysicsContract.CaveOpaqueHeight,
                    FarmEntrancePhysicsContract.CaveOpaqueHeightPixels / FarmEntrancePhysicsContract.CaveCanvasHeightPixels);
            }
            else
            {
                caveVisual.transform.localScale = new Vector3(5f, 4f, 1f); // v6: boca proeminente ~5x4
            }

            var trigger = entrance.AddComponent<BoxCollider2D>();
            trigger.isTrigger = true;
            var region = FarmEntrancePhysicsContract.CaveInteractionTrigger;
            trigger.offset = region.Center - (Vector2)entrance.transform.position;
            trigger.size = region.Size;

            foreach (var measuredBase in FarmEntrancePhysicsContract.CaveSideBases)
            {
                var body = new GameObject("Solid_" + measuredBase.Id);
                body.transform.SetParent(entrance.transform, false);
                body.transform.position = measuredBase.Center;
                CindarsHope.Editor.Physics.GenerateGameplayPhysicsLayers.TryAssignLayer(
                    body, CindarsHope.Editor.Physics.GenerateGameplayPhysicsLayers.WorldSolid);
                var bodyCollider = body.AddComponent<BoxCollider2D>();
                bodyCollider.isTrigger = false;
                bodyCollider.size = measuredBase.Size;
            }

            var interactable = entrance.AddComponent<CaveEntranceInteractable>();
            var serializedInteractable = new SerializedObject(interactable);
            serializedInteractable.FindProperty("_targetSpawnId").stringValue = "cave_from_farm";
            serializedInteractable.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(interactable);
        }

        // fable_51: Zrix's cave-contract board, mounted at the cave mouth. It is ANOTHER ACCESS
        // POINT with the CaveContract source — NOT a second quest system. It reuses the existing
        // QuestBoardInteractable, posting the 8 canonical cc_* ids (6 milestones + 2 weeklies).
        // The 1x milestones are offered/rotated by CaveContractService (QuestRuntimeBootstrap);
        // this board just lets the player accept/turn them in via the existing F34 quest flow.
        private static void CreateZrixContractBoard()
        {
            var board = new GameObject("Board_Zrix");
            // v5: mural de contratos perto da caverna NO (spec_farm_scene_relayout_v4 §15.2 v5).
            // Coord 56x40: (-21, 15).
            // v7: mural de contratos perto da caverna NO (spec_farm_scene_relayout_v4 §15.5 v7).
            // The board occupies the east side of the canonical cave clearing.
            board.transform.position = new Vector3(FarmLevel1LayoutContract.CaveBoardX, FarmLevel1LayoutContract.CaveBoardY, 0f);

            if (!ScaleProfileLibrary.AttachApplicator(board, EntityScaleCategory.ContractBoard))
            {
                board.transform.localScale = new Vector3(0.9f, 1.1f, 1f);
            }

            var visual = CreateVisualRoot(board.transform, "Visual", Vector3.zero);
            var sign = visual.gameObject.AddComponent<SpriteRenderer>();
            var boardSprite = WorldSpriteLibrary.Prop("notice_board_keyart_v1");
            if (boardSprite == null)
                throw new System.InvalidOperationException("Farm contract board sprite is missing.");
            sign.sprite = boardSprite;
            sign.spriteSortPoint = SpriteSortPoint.Pivot;
            TrySetSortingLayer(sign, "World", 0);
            // Measured alpha support in the approved1254px canvas; retain the functional root scale.
            var visualScale = 3.51f / (boardSprite.bounds.size.y * (1182f / 1254f));
            var support = boardSprite.bounds.min + new Vector3(boardSprite.bounds.size.x * (627.5f / 1254f),
                boardSprite.bounds.size.y * (186f / 1254f), 0f);
            visual.localScale = new Vector3(visualScale / board.transform.lossyScale.x,
                visualScale / board.transform.lossyScale.y, 1f);
            visual.position = board.transform.position - support * visualScale;

            var trigger = board.AddComponent<BoxCollider2D>();
            trigger.isTrigger = true;
            trigger.size = new Vector2(1.2f, 1.6f);

            var postedIds = new List<string>();
            foreach (var depth in CindarsHope.Quests.CaveContracts.CaveContractCatalog.MilestoneDepths)
            {
                postedIds.Add(CindarsHope.Quests.CaveContracts.CaveContractCatalog.MilestoneId(depth));
            }
            // Week 0 weekly instance ids (the board re-resolves whatever is active at interact time).
            postedIds.Add(CindarsHope.Quests.CaveContracts.CaveContractCatalog.WeeklyInstanceId(
                CindarsHope.Quests.CaveContracts.CaveContractCatalog.BossRematchId, 0));
            postedIds.Add(CindarsHope.Quests.CaveContracts.CaveContractCatalog.WeeklyInstanceId(
                CindarsHope.Quests.CaveContracts.CaveContractCatalog.NoHitFloorId, 0));

            var interactable = board.AddComponent<CindarsHope.Quests.Runtime.QuestBoardInteractable>();
            var so = new SerializedObject(interactable);
            so.FindProperty("_boardId").stringValue = "board_zrix_cave_contracts";
            so.FindProperty("_interactionPrompt").stringValue =
                CindarsHope.Localization.LocalizationService.Get("interact.zrix_board.prompt");
            var arr = so.FindProperty("_postedQuestIds");
            arr.arraySize = postedIds.Count;
            for (int i = 0; i < postedIds.Count; i++)
            {
                arr.GetArrayElementAtIndex(i).stringValue = postedIds[i];
            }
            so.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(interactable);
        }

        // ── Fase 5: Zrix perambulando no bosque NO ────────────────────────────────────────────────
        // Replica o minimo de CreateDialogueNpc da cidade: NpcController + Rigidbody2D + NpcWanderer
        // + BoxCollider2D trigger. Nao precisa de DialogueModal (o mural Board_Zrix ja e o canal
        // de contratos; Zrix so perambula na fazenda). Wiring: NpcDataSO Npc_Zrix.asset.
        // ConfigureMovement(1.0f, 4f, 2.5f, 5.5f, clampMin(-26,4), clampMax(-10,16)).
        private const string ZrixNpcDataPath = "Assets/_Game/Data/NPCs/Npc_Zrix.asset";

        private static void CreateFarmZrixNpc()
        {
            var npcData = AssetDatabase.LoadAssetAtPath<NpcDataSO>(ZrixNpcDataPath);
            if (npcData == null)
            {
                Debug.LogWarning($"[CreateMvpFarmScene] NpcDataSO de Zrix nao encontrado em {ZrixNpcDataPath}. " +
                                 "Zrix nao sera criado na FarmScene. Rode 'Inicializar Projeto' apos criar o asset.");
                return;
            }

            var npcObject = new GameObject("NPC_Zrix_Farm");
            // v7: borda oeste, bosque denso (spec_farm_scene_relayout_v4 §15.5 v7).
            npcObject.transform.position = new Vector3(-26f, 8f, 0f);
            if (!ScaleProfileLibrary.AttachApplicator(npcObject, EntityScaleCategory.NPC))
            {
                npcObject.transform.localScale = new Vector3(1f, 1.5f, 1f);
            }

            var renderer = npcObject.AddComponent<SpriteRenderer>();
            // Usa o BodySprite real do Zrix (mesmo padrao dos NPCs de dialogo da cidade); so cai no
            // placeholder azul-ardosia se AssignNpcBodySprites nao tiver setado o sprite. Sprite real sem tint.
            var hasBodySprite = npcData.BodySprite != null;
            renderer.sprite = hasBodySprite ? npcData.BodySprite : GetBuiltinSprite();
            renderer.color = hasBodySprite ? Color.white : new Color(0.43f, 0.52f, 0.68f);
            renderer.sortingOrder = 0;
            renderer.spriteSortPoint = SpriteSortPoint.Pivot;
            TrySetSortingLayer(renderer, "World", renderer.sortingOrder);

            // Trigger de interacao (1x1) — sem DialogueModal na fazenda; interacao nao abre dialogo.
            var trigger = npcObject.AddComponent<BoxCollider2D>();
            trigger.isTrigger = true;
            trigger.size = Vector2.one;

            // Rigidbody2D necessario para o NpcWanderer se mover.
            var body = npcObject.AddComponent<Rigidbody2D>();
            body.bodyType = RigidbodyType2D.Dynamic;
            body.gravityScale = 0f;
            body.constraints = RigidbodyConstraints2D.FreezeRotation;
            body.interpolation = RigidbodyInterpolation2D.Interpolate;
            body.linearDamping = 4f;

            // Collider solido nos pes (filho separado para nao colidir com o trigger 1x1).
            var solidBody = new GameObject("SolidBody");
            solidBody.transform.SetParent(npcObject.transform);
            solidBody.transform.localPosition = new Vector3(0f, -0.35f, 0f);
            solidBody.transform.localScale = Vector3.one;
            var solidCol = solidBody.AddComponent<BoxCollider2D>();
            solidCol.isTrigger = false;
            solidCol.size = new Vector2(0.55f, 0.4f);

            // NpcController: wiring minimo (sem DialogueModal — Zrix so perambula na fazenda).
            var controller = npcObject.AddComponent<NpcController>();
            var serializedController = new SerializedObject(controller);
            SetReference(serializedController, "_npcData", npcData);
            // _dialogueModal e _modalManager ficam null — interacao logara aviso mas nao crashara.
            SetReference(serializedController, "_collider", trigger);
            SetReference(serializedController, "_spriteRenderer", renderer);

            // NpcWanderer: perambulacao lenta no bosque NO.
            var wanderer = npcObject.AddComponent<NpcWanderer>();
            var serializedWanderer = new SerializedObject(wanderer);
            SetReference(serializedWanderer, "_npcData", npcData);
            SetReference(serializedWanderer, "_rigidbody", body);
            serializedWanderer.ApplyModifiedPropertiesWithoutUndo();

            // NpcWalkAnimator: anima a caminhada (5x5) IGUAL aos NPCs da cidade. Sem ele o Zrix
            // perambula mas fica no frame parado (bug: CreateFarmZrixNpc replicava "o minimo da cidade"
            // mas esquecia justamente o animator). Le NpcDataSO.WalkAnimResourcesPath em runtime.
            var walkAnimator = npcObject.AddComponent<CindarsHope.NPC.NpcWalkAnimator>();
            var serializedWalkAnimator = new SerializedObject(walkAnimator);
            SetReference(serializedWalkAnimator, "_npcData", npcData);
            serializedWalkAnimator.ApplyModifiedPropertiesWithoutUndo();

            // Fade-in de aparição: o Zrix nasce longe (bosque NO) e "aparece" quando o player chega
            // perto. NpcAppearFade materializa suave (alpha 0→1) na 1a vez que entra na câmera.
            npcObject.AddComponent<CindarsHope.NPC.NpcAppearFade>();

            // ConfigureMovement(speed, radius, pauseMin, pauseMax, clampMin, clampMax)
            // Especificacao: speed=1.0, radius=4.0, pauseMin=2.5, pauseMax=5.5, clamp(-26,4)(-10,16)
            wanderer.ConfigureMovement(1.0f, 4f, 2.5f, 5.5f,
                new Vector2(-26f, 4f), new Vector2(-10f, 16f));

            SetReference(serializedController, "_wanderer", wanderer);
            serializedController.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(controller);
            EditorUtility.SetDirty(wanderer);
        }

        // ── Fase 6 (v7): 3 areas de expansao reservadas nas BORDAS ─────────────────────────────
        // Placeholder visual (borda escura + overlay semi-transparente) para as 3 regioes futuras.
        // v7 (spec_farm_scene_relayout_v4 §15.5): Exp_North, Exp_NE, Exp_West nas BORDAS — fora do miolo.
        // Nao-araveis (registradas no FarmSceneRuntimeBootstrap).
        private static void CreateExpansionAreaPlaceholders()
        {
            var parent = new GameObject("ExpansionAreaPlaceholders");
            parent.transform.position = Vector3.zero;

            // Exp_North: borda norte, centro (-2, 16.5), 8x4
            CreateExpansionPlaceholder(parent.transform, "Exp_North",
                new Vector3(-2f, 16.5f, 0f), new Vector2(8f, 4f));
            // Exp_NE: borda norte leste, centro (16, 16.5), 7x4
            CreateExpansionPlaceholder(parent.transform, "Exp_NE",
                new Vector3(16f, 16.5f, 0f), new Vector2(7f, 4f));
            // Exp_West: borda oeste sul, centro (-30, -10), 5x8
            CreateExpansionPlaceholder(parent.transform, "Exp_West",
                new Vector3(-30f, -10f, 0f), new Vector2(5f, 8f));
        }

        // Cria uma area de expansao reservada: overlay semi-transparente + borda escura.
        // Sem collider fisico (apenas visual de gizmo/placeholder em editor mode).
        private static void CreateExpansionPlaceholder(Transform parent, string name, Vector3 center, Vector2 size)
        {
            var obj = new GameObject(name);
            obj.transform.SetParent(parent);
            obj.transform.position = center;

            // Overlay semi-transparente (hachura) — cinza-roxo simbolizando area bloqueada/futura.
            var overlay = new GameObject("Overlay");
            overlay.transform.SetParent(obj.transform);
            overlay.transform.localPosition = Vector3.zero;
            overlay.transform.localScale = new Vector3(size.x, size.y, 1f);
            var overlaySr = overlay.AddComponent<SpriteRenderer>();
            overlaySr.sprite = GetBuiltinSprite();
            overlaySr.color = new Color(0.35f, 0.28f, 0.50f, 0.22f); // roxo-escuro semi-transparente
            overlaySr.sortingOrder = 0;
            TrySetSortingLayer(overlaySr, "Ground", 0);

            // Borda N (topo)
            CreateExpansionBorder(obj.transform, "Border_N",
                new Vector3(0f,  size.y * 0.5f, 0f), new Vector3(size.x, 0.15f, 1f));
            // Borda S (base)
            CreateExpansionBorder(obj.transform, "Border_S",
                new Vector3(0f, -size.y * 0.5f, 0f), new Vector3(size.x, 0.15f, 1f));
            // Borda L (leste)
            CreateExpansionBorder(obj.transform, "Border_E",
                new Vector3(size.x * 0.5f, 0f, 0f), new Vector3(0.15f, size.y, 1f));
            // Borda O (oeste)
            CreateExpansionBorder(obj.transform, "Border_W",
                new Vector3(-size.x * 0.5f, 0f, 0f), new Vector3(0.15f, size.y, 1f));

            // Trigger de deteccao (para futuro desbloqueio via Quadro de Evolucoes).
            var col = obj.AddComponent<BoxCollider2D>();
            col.isTrigger = true;
            col.size = size;
            foreach (var debugRenderer in obj.GetComponentsInChildren<Renderer>())
                debugRenderer.enabled = false;
        }

        private static void CreateExpansionBorder(Transform parent, string name, Vector3 localPos, Vector3 localScale)
        {
            var border = new GameObject(name);
            border.transform.SetParent(parent);
            border.transform.localPosition = localPos;
            border.transform.localScale = localScale;
            var sr = border.AddComponent<SpriteRenderer>();
            sr.sprite = GetBuiltinSprite();
            sr.color = new Color(0.20f, 0.14f, 0.35f, 0.75f); // roxo-escuro para borda
            sr.sortingOrder = 0;
            TrySetSortingLayer(sr, "Ground", 0);
        }

        private static void CreateFarmResourceInteractables(InventoryManager inventoryManager)
        {
            var parent = new GameObject("FarmResourceInteractables");
            parent.transform.position = Vector3.zero;

            // v7: RockResource_01 na borda oeste (spec_farm_scene_relayout_v4 §15.5 v7).
            // Coord 64x44: (-31, 6).
            CreateRockResource(parent.transform, inventoryManager, new Vector3(-31f, 6f, 0f));
            // v7: TreeResource_01 absorvido pelo bosque oeste (posicionado dentro do cluster).
            CreateTreeResource(parent.transform, inventoryManager, new Vector3(-30f, 14f, 0f));
            // LakeFishing: FishingSpot at (7.8, -2.8) already implements IInteractable (prompt: "Pescar")
            // No additional FarmResourceInteractable needed for the lake.
        }

        // fable_54: pontos reais de forrageio sazonal na Zone_Forage (-8,-2). IDs estaveis
        // farm_forage_01..06; o FarmForageRuntimeService (bootstrap) seleciona deterministicamente
        // quais ficam ativos por dia/estacao e (re)spawna por politica. Refs serializadas; SEM Find.
        private static void CreateForagePoints()
        {
            var parent = new GameObject("FarmForagePoints");
            parent.transform.position = Vector3.zero;

            // v7: cluster borda oeste (spec_farm_scene_relayout_v4 §15.5 v7). IDs mantidos (farm_forage_01..06).
            // Coords 64x44: (-31,-4)(-29,-4)(-31,-6)(-29,-6)(-31,-2)(-29,-2).
            var positions = new[]
            {
                new Vector3(-31f, -4f, 0f),
                new Vector3(-29f, -4f, 0f),
                new Vector3(-31f, -6f, 0f),
                new Vector3(-29f, -6f, 0f),
                new Vector3(-31f, -2f, 0f),
                new Vector3(-29f, -2f, 0f),
            };

            for (var i = 0; i < positions.Length; i++)
            {
                CreateForagePoint(parent.transform, $"farm_forage_{(i + 1):00}", positions[i]);
            }
        }

        private static void CreateForagePoint(Transform parent, string spawnId, Vector3 position)
        {
            // Fase B (spec_farm_scene_keyart_visual_corrections_v1): nunca materializar decoracao
            // (moita/mato) sobre o poligono real de agua (Lake/River) + buffer.
            if (FarmDecorationPlanner.IsOverWater(new Vector2(position.x, position.y)))
            {
                Debug.LogWarning($"CreateForagePoint: {spawnId} at {position} skipped — position is over water.");
                return;
            }

            var obj = new GameObject($"ForagePoint_{spawnId}");
            obj.transform.SetParent(parent);
            obj.transform.position = position;
            CindarsHope.Editor.Physics.GenerateGameplayPhysicsLayers.TryAssignLayer(
                obj, CindarsHope.Editor.Physics.GenerateGameplayPhysicsLayers.Interactable);
            if (!ScaleProfileLibrary.AttachApplicator(obj, EntityScaleCategory.ForagePoint))
            {
                obj.transform.localScale = new Vector3(0.85f, 0.85f, 1f);
            }

            var sr = obj.AddComponent<SpriteRenderer>();
            // Varia a especie de foliage por spawnId para quebrar repeticao visual do cluster.
            var forageFoliageNames = new[] { "bush_leafy", "bush_berry", "mushroom_cluster", "flower_patch" };
            var forageVariantIndex = System.Math.Abs(spawnId.GetHashCode()) % forageFoliageNames.Length;
            var forageSprite = WorldSpriteLibrary.Foliage(forageFoliageNames[forageVariantIndex]);
            sr.sprite = forageSprite != null ? forageSprite : GetBuiltinSprite();
            sr.color = forageSprite != null ? Color.white : new Color(0.5f, 0.72f, 0.3f);
            sr.sortingOrder = 0;
            sr.spriteSortPoint = SpriteSortPoint.Pivot;
            TrySetSortingLayer(sr, "World", 0);

            var col = obj.AddComponent<BoxCollider2D>();
            col.isTrigger = true;
            col.size = Vector2.one;

            var vc = obj.AddComponent<FarmResourceVisualController>();
            var serializedVc = new SerializedObject(vc);
            serializedVc.FindProperty("_spriteRenderer").objectReferenceValue = sr;
            serializedVc.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(vc);

            var interactable = obj.AddComponent<CindarsHope.Farm.Forage.ForagePointInteractable>();
            var serializedI = new SerializedObject(interactable);
            serializedI.FindProperty("_spawnId").stringValue = spawnId;
            serializedI.FindProperty("_zoneId").stringValue = "farm_zone_forage";
            serializedI.FindProperty("_interactionPrompt").stringValue = "Coletar forrageio";
            serializedI.FindProperty("_visualController").objectReferenceValue = vc;
            serializedI.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(interactable);
        }

        // fable_54: caixa de envio FISICA na Zone_ShippingSellpoint (3.5,7.5). Interagir deposita os
        // itens vendaveis para venda overnight (ShippingBinRuntimeService). Canal ADICIONAL ao
        // SellPoint imediato (que permanece intacto). ID estavel farm_shipping_bin_01.
        private static void CreateShippingBin()
        {
            var obj = new GameObject("ShippingBin_farm_shipping_bin_01");
            // spec_farm_scene_keyart_visual_corrections_v1: (28,4) ficava a 2u da porta da casa
            // (entrada sul em ~(28,6)), bloqueando a entrada — movido para o patio sudoeste, longe
            // da porta e da estufa (21.5,8), perto do SellPoint (24,5). Coord 64x44: (24, 1).
            obj.transform.position = new Vector3(9.6f, 6f, 0f);
            CindarsHope.Editor.Physics.GenerateGameplayPhysicsLayers.TryAssignLayer(
                obj, CindarsHope.Editor.Physics.GenerateGameplayPhysicsLayers.Interactable);
            if (!ScaleProfileLibrary.AttachApplicator(obj, EntityScaleCategory.ShippingBin))
            {
                obj.transform.localScale = new Vector3(1.4f, 1.1f, 1f);
            }

            var shippingBinSprite = WorldSpriteLibrary.Prop("shipping_bin");
            var visual = obj;
            if (shippingBinSprite != null)
            {
                visual = new GameObject("Visual");
                visual.transform.SetParent(obj.transform, false);
                float rootScale = obj.transform.lossyScale.y;
                if (float.IsNaN(rootScale) || float.IsInfinity(rootScale) || rootScale <= 0f)
                {
                    throw new System.InvalidOperationException($"CreateMvpFarmScene: ShippingBin '{obj.name}' " +
                                                               $"tem escala raiz invalida ({rootScale}).");
                }
                // O perfil reaplica somente a raiz no Awake; a compensacao do filho permanece valida.
                ApplyUniformBespokeScale(visual.transform, shippingBinSprite, ShippingBinVisualTargetHeight / rootScale);
            }
            var sr = visual.AddComponent<SpriteRenderer>();
            sr.sprite = shippingBinSprite != null ? shippingBinSprite : GetBuiltinSprite();
            sr.color = shippingBinSprite != null ? Color.white : new Color(0.78f, 0.58f, 0.22f);
            sr.sortingOrder = 0;
            sr.spriteSortPoint = SpriteSortPoint.Pivot;
            TrySetSortingLayer(sr, "World", 0);
            var col = obj.AddComponent<BoxCollider2D>();
            col.isTrigger = true;
            col.size = new Vector2(1.3f, 1.1f);

            CreateContractSolidBase(obj.transform, "SolidShippingCounter", FarmSettlementPhysicsContract.ShippingCounter);
            var interactable = obj.AddComponent<CindarsHope.Farm.Shipping.ShippingBinInteractable>();
            var serializedI = new SerializedObject(interactable);
            serializedI.FindProperty("_interactionPrompt").stringValue = "Depositar para envio";
            serializedI.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(interactable);
        }

        private static void CreateTreeResource(Transform parent, InventoryManager inventoryManager, Vector3 position)
        {
            // obj.transform.position/scale continuam sendo o que ScaleProfileLibrary/collider/layer
            // esperam (AttachApplicator baqueia a escala em target.transform, não num visualRoot — ver
            // ScaleProfileLibrary.AttachApplicator; passar um visualRoot causaria double-scale em Play
            // Mode). Só o SpriteRenderer visual muda para um child "Visual" (herda a escala do pai pela
            // hierarquia) — trees/ agora importa com pivot BottomCenter (Y-sort), então só o child
            // precisa de reposicionamento de base; obj/collider ficam intocados.
            var obj = new GameObject("TreeResource_01");
            obj.transform.SetParent(parent);
            obj.transform.position = position;
            CindarsHope.Editor.Physics.GenerateGameplayPhysicsLayers.TryAssignLayer(
                obj, CindarsHope.Editor.Physics.GenerateGameplayPhysicsLayers.Interactable);
            if (!ScaleProfileLibrary.AttachApplicator(obj, EntityScaleCategory.ResourceTree))
            {
                obj.transform.localScale = new Vector3(1.2f, 1.8f, 1f);
            }

            var visual = new GameObject("Visual");
            visual.transform.SetParent(obj.transform);
            var sr = visual.AddComponent<SpriteRenderer>();
            var treeSprite = WorldSpriteLibrary.Tree("tree_oak");
            if (treeSprite != null)
            {
                sr.sprite = treeSprite; sr.color = Color.white;
                float visualHeight = treeSprite.bounds.size.y; // child scale is 1; obj carries the scale
                visual.transform.localPosition = new Vector3(0f, WorldSpriteBasePlacement.BaseYForVisualCenter(0f, visualHeight), 0f);
            }
            else
            {
                visual.transform.localPosition = Vector3.zero;
                sr.sprite = GetBuiltinSprite(); sr.color = new Color(0.24f, 0.52f, 0.24f);
            }
            sr.sortingOrder = 0;
            sr.spriteSortPoint = SpriteSortPoint.Pivot;
            TrySetSortingLayer(sr, "World", 0);

            var col = obj.AddComponent<BoxCollider2D>();
            col.isTrigger = true;
            col.size = Vector2.one;

            var vc = obj.AddComponent<FarmResourceVisualController>();
            var serializedVc = new SerializedObject(vc);
            serializedVc.FindProperty("_spriteRenderer").objectReferenceValue = sr;
            serializedVc.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(vc);

            var interactable = obj.AddComponent<FarmResourceInteractable>();
            var serializedI = new SerializedObject(interactable);
            serializedI.FindProperty("_resourceType").enumValueIndex = (int)FarmResourceInteractableType.Tree;
            serializedI.FindProperty("_interactionPrompt").stringValue = "Cortar árvore";
            serializedI.FindProperty("_visualController").objectReferenceValue = vc;
            serializedI.FindProperty("_inventoryManager").objectReferenceValue = inventoryManager;
            var rewardProp = serializedI.FindProperty("_reward");
            rewardProp.FindPropertyRelative("_itemId").stringValue = "item_wood";
            rewardProp.FindPropertyRelative("_amount").intValue = 2;
            serializedI.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(interactable);
        }

        private static void CreateRockResource(Transform parent, InventoryManager inventoryManager, Vector3 position)
        {
            // Fase B (spec_farm_scene_keyart_visual_corrections_v1): nunca materializar decoracao
            // (pedra) sobre o poligono real de agua (Lake/River) + buffer.
            if (FarmDecorationPlanner.IsOverWater(new Vector2(position.x, position.y)))
            {
                Debug.LogWarning($"CreateRockResource: at {position} skipped — position is over water.");
                return;
            }

            // Mesmo padrão de CreateTreeResource: obj/collider/AttachApplicator intocados; sprite visual
            // num child "Visual" reposicionado pela base (props/ agora importa com pivot BottomCenter).
            var obj = new GameObject("RockResource_01");
            obj.transform.SetParent(parent);
            obj.transform.position = position;
            CindarsHope.Editor.Physics.GenerateGameplayPhysicsLayers.TryAssignLayer(
                obj, CindarsHope.Editor.Physics.GenerateGameplayPhysicsLayers.Interactable);
            if (!ScaleProfileLibrary.AttachApplicator(obj, EntityScaleCategory.ResourceRock))
            {
                obj.transform.localScale = new Vector3(1.0f, 0.85f, 1f);
            }

            var visual = new GameObject("Visual");
            visual.transform.SetParent(obj.transform);
            var sr = visual.AddComponent<SpriteRenderer>();
            var rockSprite = WorldSpriteLibrary.Prop("rock_ore_0");
            if (rockSprite != null)
            {
                sr.sprite = rockSprite; sr.color = Color.white;
                float visualHeight = rockSprite.bounds.size.y; // child scale is 1; obj carries the scale
                visual.transform.localPosition = new Vector3(0f, WorldSpriteBasePlacement.BaseYForVisualCenter(0f, visualHeight), 0f);
            }
            else
            {
                visual.transform.localPosition = Vector3.zero;
                sr.sprite = GetBuiltinSprite(); sr.color = new Color(0.55f, 0.52f, 0.50f);
            }
            sr.sortingOrder = 0;
            sr.spriteSortPoint = SpriteSortPoint.Pivot;
            TrySetSortingLayer(sr, "World", 0);

            var col = obj.AddComponent<BoxCollider2D>();
            col.isTrigger = true;
            col.size = Vector2.one;

            var vc = obj.AddComponent<FarmResourceVisualController>();
            var serializedVc = new SerializedObject(vc);
            serializedVc.FindProperty("_spriteRenderer").objectReferenceValue = sr;
            serializedVc.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(vc);

            var interactable = obj.AddComponent<FarmResourceInteractable>();
            var serializedI = new SerializedObject(interactable);
            serializedI.FindProperty("_resourceType").enumValueIndex = (int)FarmResourceInteractableType.Rock;
            serializedI.FindProperty("_interactionPrompt").stringValue = "Minerar pedra";
            serializedI.FindProperty("_visualController").objectReferenceValue = vc;
            serializedI.FindProperty("_inventoryManager").objectReferenceValue = inventoryManager;
            var rewardProp = serializedI.FindProperty("_reward");
            rewardProp.FindPropertyRelative("_itemId").stringValue = "item_stone";
            rewardProp.FindPropertyRelative("_amount").intValue = 2;
            serializedI.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(interactable);
        }

        // fable_54: CreateForageResource (smoke ForageResource_01, reward fixo item_herbs) foi
        // REMOVIDO — substituido por CreateForagePoints + ForagePointInteractable +
        // FarmForageRuntimeService. Os dois caminhos NAO coexistem (anti-regressao).

        // fable_41 lotes de expansao (norte/leste/oeste) REMOVIDOS da cena em 2026-06-26
        // (spec_farm_scene_relayout_v4 Desvio 2 corrigido): o Quadro de Evolucoes
        // (FarmEvolutionBoardInteractable) e o mecanismo de substituicao.
        // FarmLotService / FarmLotsSectionProvider / FarmLotCatalog sao sistemas de save/runtime
        // independentes e permanecem; apenas a geracao de Lot_North/East/West na cena foi removida.

        // spec_farm_scene_relayout_v4: Quadro de Evolucoes — substitui lotes fable_41.
        // v5: Posicao 56x40 (spec_farm_scene_relayout_v4 §15.2 v5): (24, 2) a leste da casa.
        private static void CreateFarmEvolutionBoard()
        {
            var obj = new GameObject("FarmEvolutionBoard");
            // v7 Coord 64x44: (30, 4) — homestead leste (spec_farm_scene_relayout_v4 §15.5 v7).
            obj.transform.position = new Vector3(FarmLevel1LayoutContract.EvolutionBoardX, FarmLevel1LayoutContract.EvolutionBoardY, 0f);
            obj.transform.localScale = Vector3.one;

            // Keep the interaction root; the measured reference board is a separate visual.
            var sr = obj.AddComponent<SpriteRenderer>();
            sr.sprite = GetBuiltinSprite();
            sr.enabled = false;
            var sign = CreateVisualRoot(obj.transform, "Visual_EvolutionSign", Vector3.zero);
            var signSprite = WorldSpriteLibrary.Prop("noticeboard_keyart_v4");
            var signRenderer = sign.gameObject.AddComponent<SpriteRenderer>();
            signRenderer.sprite = signSprite;
            signRenderer.spriteSortPoint = SpriteSortPoint.Pivot;
            TrySetSortingLayer(signRenderer, "World", 0);
            ApplyKnownOpaqueHeightScale(sign, signSprite, 2.85f, 52f / 69f);
            AlignSpriteSupport(sign, signSprite, obj.transform.position, new Vector2(39f, 8f));
            sr.sortingOrder = 0;
            sr.spriteSortPoint = SpriteSortPoint.Pivot;
            TrySetSortingLayer(sr, "World", 0);

            var col = obj.AddComponent<BoxCollider2D>();
            col.isTrigger = true;
            col.size = new Vector2(1.2f, 1.6f);

            CreateContractSolidBase(obj.transform, "SolidEvolutionBoard", FarmSettlementPhysicsContract.EvolutionBoard);
            obj.AddComponent<FarmEvolutionBoardInteractable>();
            EditorUtility.SetDirty(obj);
        }

        // spec_farm_scene_relayout_v4 v6: Faixa de montanha (N) — visual backdrop + colisao solida.
        // v6: Faixa y in [18, 22], largura total 64 (x in [-32, 32]). Colisao em y >= 18.
        private static void CreateMountainBarrier()
        {
            var root = new GameObject("MountainBarrier");
            root.transform.position = new Vector3(0f, 20f, 0f); // centro da faixa y[18,22]

            FarmLandscapeVisualComposer.CreateNorthCliff(root.transform);
        }

        // spec_farm_scene_relayout_v4 v7: Rio BORDA LESTE — nascente (22,18) → borda leste → lago SE.
        // v7 (spec_farm_scene_relayout_v4 §15.5): rio e moldura de BORDA LESTE (nunca cruza o miolo).
        //   Rota: acude (22,18)→(21,8)→(20,-2)→(19,-8)→DESAGUA na borda N do lago (~(19,-6)).
        //   Ponte v7 em (21,3); vao sem colisor. Lago centro (18,-13) ~26x14 spans x[5,31] y[-20,-6].
        //   Colisao de cada segmento alinhada com o rect visual.
        private static void CreateRiverAndBridge()
        {
            // Cor de agua v7 — azul suave tipo Stardew.
            var root = new GameObject("RiverAndBridge");
            root.transform.position = Vector3.zero;
            // spec_farm_scene_keyart_visual_corrections_v1: o rio passa CONTINUO sob a ponte (agua,
            // como um rio de verdade — nada de barro no vao). A colisao continua com um corredor
            // (RiverAbove/BelowBridgeCollisionPath) para o jogador cruzar, e o SPRITE da ponte cobre
            // esse corredor: o jogador anda sobre o deck de madeira, com a agua correndo por baixo.
            PaintWaterFootprint(root.transform, FarmSceneSpatialContract.River);
            PaintWaterFootprint(root.transform, FarmSceneSpatialContract.Lake);
            FarmLandscapeVisualComposer.CreateWaterBank(root.transform, FarmSceneSpatialContract.Lake);
            FarmLandscapeVisualComposer.CreateWaterBank(root.transform, FarmSceneSpatialContract.River);
            var waterfall = CreateVisualRoot(root.transform, "Visual_NorthWaterfall", new Vector3(28.5f, 19.5f, 0f));
            var waterfallSprite = WorldSpriteLibrary.Prop("waterfall_keyart_v4");
            var waterfallRenderer = waterfall.gameObject.AddComponent<SpriteRenderer>();
            waterfallRenderer.sprite = waterfallSprite;
            waterfallRenderer.spriteSortPoint = SpriteSortPoint.Pivot;
            waterfallRenderer.sortingOrder = 5;
            TrySetSortingLayer(waterfallRenderer, "Ground", 5);
            ApplyKnownOpaqueHeightScale(waterfall, waterfallSprite, 6f, 109f / 125f);
            AlignSpriteSupport(waterfall, waterfallSprite, new Vector3(28.5f, 20f, 0f), new Vector2(40f, 43f));

            // ── Acude / Nascente v7 — (22,18) na base da montanha norte ──────────────────────────
            // Largura levemente maior que os segmentos do rio (nascente = bacia mais aberta).

            // ── Segmentos do rio (rota v7 — borda leste, NUNCA cruza o miolo) ───────────────────
            // PONTE v7 em (21,3): vao sem colisor y∈(2,4) para o jogador atravessar a pe.
            // Segmentos com colisor PARAM acima/abaixo do vao.
            // Largura alargada de 1.8 → 4.0 (rio de verdade, a ponte deixa de "flutuar" sobre um fio dagua).

            // Seg_N v7: (22,18)→(21,8). x≈21.5, y in [8,18]. COM colisor.

            // Seg_C_Upper v7: acima da ponte. x≈21, y in [4,8]. COM colisor.

            // Vao da ponte v7: agua VISUAL sob a ponte, SEM colisor (passagem livre). x≈21, y in [2,4].

            // Seg_C_Lower v7: abaixo da ponte. x≈20, y in [-2,2]. COM colisor.

            // Seg_Lower2 v7: x≈19.5, y in [-8,-2]. COM colisor.

            // Seg_Delta v7: foz (19,-8)→borda N do lago (~(19,-6)). x≈19, y in [-8,-6]. COM colisor.
            // Funde na borda N do lago — sem terminar no nada.

            // ── Ponte v7 ─────────────────────────────────────────────────────────────────────────
            // Centro v7: (21,3); footprint ~4.6×2 (alargado para cobrir o rio agora com 4.0 de largura
            // + margem/shore, sem flutuar sobre as bordas); sortingOrder superior ao rio.
            var bridge = new GameObject("Bridge_01");
            bridge.transform.SetParent(root.transform);
            bridge.transform.position = new Vector3(27f, 3f, 0f);
            bridge.transform.localScale = FarmSceneCompositionContract.BridgeVisualLocalScale;
            var bridgeVisual = CreateVisualRoot(bridge.transform, "Visual", Vector3.zero);
            var bridgeSr = bridgeVisual.gameObject.AddComponent<SpriteRenderer>();
            const string bridgeAssetPath = "Assets/_Game/Art/Generated/World/props/bridge_keyart_v3.png";
            if (AssetImporter.GetAtPath(bridgeAssetPath) is TextureImporter bridgeImporter && bridgeImporter.maxTextureSize < 4096)
            {
                bridgeImporter.maxTextureSize = 4096;
                bridgeImporter.SaveAndReimport();
            }
            var bridgeSprite = WorldSpriteLibrary.Prop("bridge_keyart_v3");
            bridgeSr.sprite = bridgeSprite != null ? bridgeSprite : GetBuiltinSprite();
            bridgeSr.color = bridgeSprite != null ? Color.white : new Color(0.68f, 0.52f, 0.32f); // madeira clara
            bridgeSr.sortingOrder = 5;
            bridgeSr.spriteSortPoint = SpriteSortPoint.Pivot;
            TrySetSortingLayer(bridgeSr, "Ground", 5);
            if (bridgeSprite != null)
            {
                if (!SpriteOpaqueBoundsUtility.TryGetOpaqueLocalBounds(bridgeSprite, 0.05f, out var opaqueBridge))
                    throw new System.InvalidOperationException("Cannot measure keyart bridge alpha.");
                var scale = 5.1f / (bridgeSprite.bounds.size.x * (94f / 105f));
                bridgeVisual.localScale = new Vector3(scale / bridge.transform.lossyScale.x,
                    scale / bridge.transform.lossyScale.y, 1f);
                AlignSpriteSupport(bridgeVisual, bridgeSprite, new Vector3(27f, 2.5f, 0f), new Vector2(53f, 29f));
            }
            // The root retains its spatial anchor; the child carries only deck alignment and drawing.

            // ── Lago organico SE v7 (~26x14) ─────────────────────────────────────────────────────
            // Centro v7: (18,-13). spans x[5,31] y[-20,-6]; foz do rio funde na borda N (~19,-6).
        }

        // Caminhos de terra ligando os marcos da fazenda — antes so grama pelada entre predios/crafts
        // e o portao. Layer "Path" (sortingOrder 2, acima de grama sortingOrder 0 e shore sortingOrder
        // 1) via WorldTilemapGround.PaintTile. Aproximacoes retangulares das rotas — objetivo e o
        // chao deixar de ser grama uniforme e ligar os marcos, como na keyart.
        private static void CreateFarmPathNetworks()
        {
            var root = new GameObject("FarmPaths");
            root.transform.position = Vector3.zero;

            foreach (var polygon in FarmDecorationPlanner.AuthoredPaths)
                PaintPath(root.transform, polygon);
            // Backdrop continuation only: the town portal and map wall remain unchanged.
            PaintPath(root.transform, new[] { new Vector2(29f, 2f), new Vector2(36f, 2f), new Vector2(36f, 4f), new Vector2(29f, 4f) });
            FarmPathPalette.FinishEdges(root.transform.Find("VisualPathGrid/Path").GetComponent<UnityEngine.Tilemaps.Tilemap>());

        }

        private static void PaintWaterFootprint(Transform parent, string footprintId)
        {
            if (!FarmSceneSpatialContract.TryGet(footprintId, out var footprint))
                throw new System.InvalidOperationException("Farm terrain footprint not found: " + footprintId);

            WorldTilemapGround.PaintTransitionRing(parent, "WorldGrid", "WaterTransition", 2, footprint.Polygon,
                WorldTilemapGround.TerrainTransitionKind.WaterToRock);
            WorldTilemapGround.PaintPolygon(parent, "WorldGrid", "Water", 3, "ground_water", footprint.Polygon);
            TintFarmTerrain(parent, "Water", new Color(0.29f, 0.54f, 0.51f));
            TintFarmTerrain(parent, "WaterTransition", new Color(0.68f, 0.70f, 0.60f, 0f));
            FarmLandscapeVisualComposer.ApplyCalmWater(parent);
        }

        private static void PaintWaterPolygon(Transform parent, IReadOnlyList<Vector2> polygon)
        {
            WorldTilemapGround.PaintTransitionRing(parent, "WorldGrid", "WaterTransition", 2, polygon,
                WorldTilemapGround.TerrainTransitionKind.WaterToRock);
            WorldTilemapGround.PaintPolygon(parent, "WorldGrid", "Water", 3, "ground_water", polygon);
        }

        private static void PaintPath(Transform parent, IReadOnlyList<Vector2> polygon)
        {
            const float visualCellSize = 0.125f;
            var tilemap = WorldTilemapGround.GetOrCreateLayer(parent, "VisualPathGrid", "Path",
                visualCellSize, 2, "Ground");
            tilemap.tileAnchor = new Vector3(0.5f, 0f, 0f);
            tilemap.color = Color.white;
            foreach (var cell in WorldTilemapGround.RasterizePolygonCells(polygon, visualCellSize))
            {
                tilemap.SetTile(cell, FarmPathPalette.At(cell));
                tilemap.SetTileFlags(cell, UnityEngine.Tilemaps.TileFlags.None);
                tilemap.SetTransformMatrix(cell, Matrix4x4.identity);
            }
        }

        private static void TintFarmTerrain(Transform parent, string layer, Color color)
        {
            var tilemap = parent.Find("WorldGrid/" + layer)?.GetComponent<UnityEngine.Tilemaps.Tilemap>();
            if (tilemap != null) tilemap.color = color;
        }

        private static void MaterializeFarmSpatialCollision()
        {
            var root = new GameObject("FarmSpatialCollision");
            root.transform.position = Vector3.zero;

            for (var i = 0; i < FarmSceneSpatialContract.All.Count; i++)
            {
                var footprint = FarmSceneSpatialContract.All[i];
                if (footprint.Id == FarmSceneSpatialContract.Mountain || !FarmSceneNavigationPolicy.RequiresMaterializedTerrainCollider(footprint)) continue;

                var collision = new GameObject("Collision_" + footprint.Id);
                collision.transform.SetParent(root.transform);
                if (footprint.Id == FarmSceneSpatialContract.River)
                {
                    AddRiverColliderWithBridgeCorridor(collision);
                    continue;
                }

                var polygon = collision.AddComponent<PolygonCollider2D>();
                polygon.isTrigger = false;
                polygon.points = CopyPolygon(footprint.Id == FarmSceneSpatialContract.Lake
                    ? FarmSceneSpatialContract.LakeCollisionPath : footprint.Polygon);
            }
        }

        private static void AddRiverColliderWithBridgeCorridor(GameObject collision)
        {
            // spec_farm_scene_keyart_visual_corrections_v1: DOIS PolygonCollider2D SEPARADOS (um por
            // filho), nao um unico collider com pathCount=2. Um collider multipath, dependendo do
            // winding dos paths, pode NAO abrir o vao (a fisica preenchia o corredor y[2,4] e o jogador
            // nao conseguia cruzar a ponte). Colliders independentes garantem o corredor real. Bonus:
            // o capture de debug desenha o AABB (bounds) de cada collider — com um multipath o AABB
            // cobria o rio inteiro (parecia solido); com dois, os AABBs mostram o vao entre eles.
            var above = new GameObject("RiverCollider_AboveBridge");
            above.transform.SetParent(collision.transform);
            above.transform.localPosition = Vector3.zero;
            var aboveCol = above.AddComponent<PolygonCollider2D>();
            aboveCol.isTrigger = false;
            aboveCol.points = CopyPolygon(FarmSceneSpatialContract.RiverAboveBridgeCollisionPath);

            var below = new GameObject("RiverCollider_BelowBridge");
            below.transform.SetParent(collision.transform);
            below.transform.localPosition = Vector3.zero;
            var belowCol = below.AddComponent<PolygonCollider2D>();
            belowCol.isTrigger = false;
            belowCol.points = CopyPolygon(FarmSceneSpatialContract.RiverBelowBridgeCollisionPath);
        }

        private static Vector2[] CopyPolygon(IReadOnlyList<Vector2> polygon)
        {
            var points = new Vector2[polygon.Count];
            for (var i = 0; i < points.Length; i++) points[i] = polygon[i];
            return points;
        }

        // spec_farm_scene_relayout_v4 v7: 4 veios de minerio bloqueados na base da montanha.
        // v7 Posicoes 64x44: (-18,18.5), (-9,18.5), (0,18.5), (9,18.5).
        private static void CreateLockedOreNodes()
        {
            var root = new GameObject("LockedOreNodes");
            root.transform.position = Vector3.zero;

            var positions = new[]
            {
                new Vector3(-18f, 15.5f, 0f),
                new Vector3( -9f, 16.2f, 0f),
                new Vector3( -2f, 15.1f, 0f),
                new Vector3(  6f, 16.6f, 0f),
            };

            var nodeIds = new[]
            {
                "ore_node_farm_01",
                "ore_node_farm_02",
                "ore_node_farm_03",
                "ore_node_farm_04",
            };

            for (var i = 0; i < positions.Length; i++)
            {
                var obj = new GameObject($"OreNode_{nodeIds[i]}");
                obj.transform.SetParent(root.transform);
                obj.transform.position = positions[i];
                obj.transform.localScale = new Vector3(1.2f, 1.2f, 1f);

                var sr = obj.AddComponent<SpriteRenderer>();
                var oreNodeSprite = WorldSpriteLibrary.Prop($"rock_ore_{i % 6}");
                sr.sprite = oreNodeSprite != null ? oreNodeSprite : GetBuiltinSprite();
                sr.color = oreNodeSprite != null ? Color.white : new Color(0.45f, 0.40f, 0.36f); // pedra escura com veia
                sr.sortingOrder = 0;
                sr.spriteSortPoint = SpriteSortPoint.Pivot;
                TrySetSortingLayer(sr, "World", 0);

                var col = obj.AddComponent<BoxCollider2D>();
                col.isTrigger = true;
                col.size = Vector2.one;

                var interactable = obj.AddComponent<LockedOreNodeInteractable>();
                interactable.EditorSetNodeId(nodeIds[i]);
                EditorUtility.SetDirty(interactable);
            }
        }

        // spec_farm_scene_landmarks_and_agriculture_v1: composition only.  No child created here has a
        // collider or gameplay component; FarmPlot, AnimalReleaseHandler and FishingSpot retain ownership.
        private static void CreateLandmarkVisualComposition()
        {
            var farmPlots = RequireSceneRoot("FarmPlots");
            PaintCentralFieldSoil(farmPlots);
            // The field remains genuinely arable; mature crops are not faked with permanent sprites.

            var house = RequireSceneRoot("FarmHouse");
            CreateVisualSprite(house, "Visual_HomesteadHay", WorldSpriteLibrary.Prop("hay_bale"), new Vector3(-3.5f, -1.5f, 0f));

            var animalHousings = RequireSceneRoot("FarmAnimalHousings");
            CreateCoopPenComposition(animalHousings);

            var trees = RequireSceneRoot("Trees");
            CreateVisualSprite(trees, "Visual_WestForestFoliage", WorldSpriteLibrary.Foliage("undergrowth_keyart_v4"), new Vector3(-27f, 8f, 0f));
            var fonte = RequireSceneRoot("FonteAnya");
            CreateVisualSprite(fonte, "Visual_AnyaClearing", WorldSpriteLibrary.Foliage("wildflowers_keyart_v4"), new Vector3(1.5f, -1f, 0f));

            var ore = RequireSceneRoot("LockedOreNodes");
            CreateVisualSprite(ore, "Visual_NorthCliffOre", WorldSpriteLibrary.Prop("rock_ore_0"), new Vector3(14f, 18.5f, 0f));
            var fishing = RequireSceneRoot("FishingSpot");


            CreateFarmRichnessComposition();
        }

        // FarmRichness wave (2026-08-17): props visuais isolados em coordenadas de MUNDO
        // (root proprio na origem, sem herdar offset de FarmHouse/FarmPlots). Sem colliders novos.
        private static void CreateFarmRichnessComposition()
        {
            var richness = new GameObject("FarmRichness");
            richness.transform.position = Vector3.zero;

            var wellVisual = CreateVisualRoot(richness.transform, "Visual_CentralWell", new Vector3(FarmLevel1LayoutContract.WellX, FarmLevel1LayoutContract.WellY, 0f));
            var wellSprite = WorldSpriteLibrary.Prop("well_keyart_v3");
            var wellRenderer = wellVisual.gameObject.AddComponent<SpriteRenderer>();
            wellRenderer.sprite = wellSprite != null ? wellSprite : GetBuiltinSprite();
            wellRenderer.color = wellSprite != null ? Color.white : Color.magenta;
            wellRenderer.sortingOrder = 0;
            wellRenderer.spriteSortPoint = SpriteSortPoint.Pivot;
            TrySetSortingLayer(wellRenderer, "World", wellRenderer.sortingOrder);
            ApplyKnownOpaqueHeightScale(wellVisual, wellSprite, 4.2f, 79f / 98f);
            AlignSpriteSupport(wellVisual, wellSprite, new Vector3(FarmLevel1LayoutContract.WellX, FarmLevel1LayoutContract.WellY, 0f), new Vector2(39f, 31f));
            CreateContractSolidBase(wellVisual.parent, "CentralWellSolidBase", FarmSettlementPhysicsContract.CentralWell);

            CreateScarecrowVisual(richness.transform, "Visual_FieldScarecrow_01", new Vector3(-10.5f, -1f, 0f));
            CreateScarecrowVisual(richness.transform, "Visual_FieldScarecrow_02", new Vector3(4.5f, -1f, 0f));
            CreateSizedFarmVisual(richness.transform, "Visual_HouseCrates", WorldSpriteLibrary.Prop("crate"), new Vector3(11.4f, 8.8f, 0f), 1.8f);
            CreateSizedFarmVisual(richness.transform, "Visual_HouseBench", WorldSpriteLibrary.Prop("bench"), new Vector3(20.5f, 8.8f, 0f), 1.4f);
            CreateSizedFarmVisual(richness.transform, "Visual_GreenhouseCompost", WorldSpriteLibrary.Prop("compost_bin"), new Vector3(24.8f, 8.3f, 0f), 1.3f);
            CreateSizedFarmVisual(richness.transform, "Visual_BarnHay", WorldSpriteLibrary.Prop("hay_bale"), new Vector3(FarmLevel1LayoutContract.BarnX - 3.2f, FarmLevel1LayoutContract.BarnY + 0.5f, 0f), 1.1f);
            CreateSizedFarmVisual(richness.transform, "Visual_CheeseCrate", WorldSpriteLibrary.Prop("crate"), new Vector3(FarmLevel1LayoutContract.ProcessingAX + 2.8f, FarmLevel1LayoutContract.ProcessingAY, 0f), 0.9f);
            CreateSizedFarmVisual(richness.transform, "Visual_ShedCrate", WorldSpriteLibrary.Prop("crate"), new Vector3(FarmLevel1LayoutContract.ProcessingBX + 2.5f, FarmLevel1LayoutContract.ProcessingBY + 0.2f, 0f), 1f);
            var flowerAccents = new[]
            {
                new Vector2(11.3f, 7f), new Vector2(12f, 5.2f), new Vector2(20f, 5.2f), new Vector2(24.5f, 5.6f),
                new Vector2(-18.5f, -17f), new Vector2(-12.4f, -18.3f), new Vector2(-5f, -17.4f), new Vector2(1.2f, -17.5f),
                new Vector2(-10.7f, 4f), new Vector2(-10.8f, 0.6f), new Vector2(4.6f, -6f), new Vector2(7.4f, -1.4f)
            };
            for (var accent = 0; accent < flowerAccents.Length; accent++)
                CreateSizedFarmVisual(richness.transform, "Visual_FlowerAccent_" + accent, WorldSpriteLibrary.Foliage("wildflowers_keyart_v4"), flowerAccents[accent], 0.75f);

        }

        private static void CreateSizedFarmVisual(Transform parent, string name, Sprite sprite, Vector3 localPosition, float worldHeight)
        {
            if (sprite == null) return;
            var visual = CreateVisualRoot(parent, name, localPosition);
            var renderer = visual.gameObject.AddComponent<SpriteRenderer>();
            renderer.sprite = sprite;
            renderer.spriteSortPoint = SpriteSortPoint.Pivot;
            ApplyFarmDecorationSorting(renderer);
            var uniformScale = worldHeight / sprite.bounds.size.y;
            visual.localScale = new Vector3(uniformScale / parent.lossyScale.x, uniformScale / parent.lossyScale.y, 1f);
        }

        private static void CreateScarecrowVisual(Transform parent, string name, Vector3 worldPosition)
        {
            var visual = CreateVisualRoot(parent, name, worldPosition);
            var sprite = WorldSpriteLibrary.Prop("scarecrow");
            var renderer = visual.gameObject.AddComponent<SpriteRenderer>();
            renderer.sprite = sprite != null ? sprite : GetBuiltinSprite();
            renderer.color = sprite != null ? Color.white : Color.magenta;
            renderer.sortingOrder = 0;
            renderer.spriteSortPoint = SpriteSortPoint.Pivot;
            TrySetSortingLayer(renderer, "World", renderer.sortingOrder);
            ApplyUniformBespokeScale(visual, sprite, 1.8f);
        }

        // Cercado aberto (retangulo sem lado norte) em frente ao Coop_01 (~x[-26,-19] y[-16,-14]).
        // FarmAnimalHousings esta na origem do mundo, entao as coordenadas locais == mundo.
        private static void CreateCoopPenComposition(Transform animalHousings)
        {
            var pen = CreateVisualRoot(animalHousings, "Visual_CoopPen", new Vector3(FarmLevel1LayoutContract.CoopX + 16f, FarmLevel1LayoutContract.CoopY + 18f, 0f));
            CreateVisualSprite(pen, "Visual_CoopPenFence_W", WorldSpriteLibrary.Prop("fence"), new Vector3(-18.5f, -18.5f, 0f));
            CreateVisualSprite(pen, "Visual_CoopPenFence_E", WorldSpriteLibrary.Prop("fence"), new Vector3(-13.5f, -18.5f, 0f));
            CreateVisualSprite(pen, "Visual_CoopPenTrough", WorldSpriteLibrary.Prop("feeding_trough"), new Vector3(-18f, -19.5f, 0f));
            CreateVisualSprite(pen, "Visual_CoopPenHay", WorldSpriteLibrary.Prop("hay_bale"), new Vector3(-14f, -19.5f, 0f));
        }

        private static void CreateFarmDecoration()
        {
            var root = new GameObject("FarmDecoration");
            root.transform.position = Vector3.zero;
            var plan = FarmDecorationPlanner.Plan();
            for (var i = 0; i < plan.Count; i++)
            {
                var placement = plan[i];
                var visual = CreateVisualRoot(root.transform, "Decoration_" + placement.Biome + "_" + i.ToString("D3"), placement.Position);
                var renderer = visual.gameObject.AddComponent<SpriteRenderer>();
                var sprite = ResolveFarmDecorationSprite(placement.SpriteId);
                renderer.sprite = sprite != null ? sprite : GetBuiltinSprite();
                var targetHeight = placement.SpriteId.Contains("tree_stump") || placement.SpriteId.Contains("log_fallen")
                    ? 0.9f : placement.SpriteId.Contains("mushroom") ? 0.55f : 0.65f;
                ApplyUniformBespokeScale(visual, sprite, targetHeight);
                renderer.color = sprite != null ? Color.white : Color.magenta;
                renderer.sortingOrder = 0;
                renderer.spriteSortPoint = SpriteSortPoint.Pivot;
                ApplyFarmDecorationSorting(renderer);
            }
        }

        private static void ApplyFarmDecorationSorting(SpriteRenderer renderer)
        {
            // Ground-cover art must stay beneath tree canopies regardless of its world Y.
            var isGroundCover = renderer.sprite != null &&
                AssetDatabase.GetAssetPath(renderer.sprite).Contains("/foliage/");
            var behindCliff = renderer.transform.position.y >= 16.5f;
            renderer.sortingOrder = behindCliff ? 3 : isGroundCover ? 4 : 0;
            TrySetSortingLayer(renderer, behindCliff || isGroundCover ? "Ground" : "World", renderer.sortingOrder);
        }

        private static Sprite ResolveFarmDecorationSprite(string spriteId)
        {
            var separator = spriteId.IndexOf('/');
            if (separator <= 0 || separator >= spriteId.Length - 1) return null;
            var category = spriteId.Substring(0, separator);
            var name = spriteId.Substring(separator + 1);
            if (category == "foliage")
                name = name == "flower_patch" ? "wildflowers_keyart_v4"
                    : name == "bush_leafy" || name == "bush_berry" ? "undergrowth_keyart_v4" : name;
            return category switch
            {
                "foliage" => WorldSpriteLibrary.Foliage(name),
                "props" => WorldSpriteLibrary.Prop(name),
                "trees" => WorldSpriteLibrary.Tree(name),
                _ => null
            };
        }

        private static Transform RequireSceneRoot(string rootName)
        {
            var transforms = Object.FindObjectsByType<Transform>(FindObjectsSortMode.None);
            for (var i = 0; i < transforms.Length; i++)
            {
                if (transforms[i].name == rootName && transforms[i].parent == null) return transforms[i];
            }

            throw new System.InvalidOperationException("Farm landmark functional root is missing: " + rootName);
        }

        private static Transform CreateVisualRoot(Transform parent, string name, Vector3 localPosition)
        {
            var visual = new GameObject(name);
            visual.transform.SetParent(parent);
            visual.transform.localPosition = localPosition;
            visual.transform.localRotation = Quaternion.identity;
            visual.transform.localScale = Vector3.one;
            return visual.transform;
        }

        private static void PaintCentralFieldSoil(Transform parent)
        {
            if (!FarmSceneSpatialContract.TryGet(FarmSceneSpatialContract.CropField, out var cropField))
            {
                throw new System.InvalidOperationException("Farm landmark crop field footprint is missing.");
            }

            const float cellSize = 0.5f;
            var soil = WorldSpriteLibrary.Ground("ground_soil");
            var tilemap = WorldTilemapGround.GetOrCreateLayer(parent, "VisualFieldGrid",
                "Visual_CentralFieldSoil", cellSize, 1, "Ground");
            tilemap.tileAnchor = new Vector3(0.5f, 0.5f, 0f);
            // Preserve the native 32-pixel/world-unit texture while using half-unit edge cells.
            // Two empty beds remain tillable; no crop or irrigation state is created by the art.
            var slices = new UnityEngine.Tilemaps.Tile[16];
            for (var part = 0; part < slices.Length; part++)
            {
                var assetPath = "Assets/_Game/Art/Generated/World/_TileAssets/farm_soil_slice_" + part + ".asset";
                var tile = AssetDatabase.LoadAssetAtPath<UnityEngine.Tilemaps.Tile>(assetPath);
                if (tile == null)
                {
                    tile = ScriptableObject.CreateInstance<UnityEngine.Tilemaps.Tile>();
                    var sprite = Sprite.Create(soil.texture, new Rect((part % 4) * 16, (part / 4) * 16, 16, 16),
                        new Vector2(0.5f, 0.5f), 32f, 0, SpriteMeshType.FullRect);
                    sprite.name = "farm_soil_slice_" + part;
                    tile.sprite = sprite;
                    tile.colliderType = UnityEngine.Tilemaps.Tile.ColliderType.None;
                    AssetDatabase.CreateAsset(tile, assetPath);
                    AssetDatabase.AddObjectToAsset(sprite, tile);
                }
                slices[part] = tile;
            }
            for (var x = -16; x < 10; x++)
            for (var y = -8; y < 18; y++)
            {
                if (y >= 4 && y < 6) continue;
                // Chamfer only the four outside corners, leaving stable tile/world identity intact.
                if ((x == -16 || x == 9) && (y == -8 || y == 17)) continue;
                var part = ((x % 4 + 4) % 4) + ((y % 4 + 4) % 4) * 4;
                tilemap.SetTile(new Vector3Int(x, y, 0), slices[part]);
            }
        }

        private static void CreateVisualSprite(Transform parent, string name, Sprite sprite, Vector3 localPosition)
        {
            var visual = CreateVisualRoot(parent, name, localPosition);
            var renderer = visual.gameObject.AddComponent<SpriteRenderer>();
            renderer.sprite = sprite != null ? sprite : GetBuiltinSprite();
            renderer.color = sprite != null ? Color.white : Color.magenta;
            renderer.sortingOrder = 0;
            renderer.spriteSortPoint = SpriteSortPoint.Pivot;
            ApplyFarmDecorationSorting(renderer);
        }

        // spec_farm_scene_relayout_v4: FarmSceneRuntimeBootstrap — configura FarmTileGrid v4
        // e zonas nao-araveis no Start(). FarmTileGrid resolvido em runtime via
        // DomainManagerRegistry (SaveManager o registra no Initialize()) — sem wiring de editor
        // necessario (arch: quebra do ciclo mutuo Farm|Save).
        private static void CreateFarmSceneRuntimeBootstrap()
        {
            var obj = new GameObject("FarmSceneRuntimeBootstrap");
            var bootstrap = obj.AddComponent<FarmSceneRuntimeBootstrap>();
            var bases = RequireSceneRoot("FarmDecoration").GetComponentsInChildren<BoxCollider2D>();
            var serialized = new SerializedObject(bootstrap);
            var references = serialized.FindProperty("_authoredSolidBases");
            references.arraySize = 0;
            foreach (var solid in bases)
            {
                if (solid.isTrigger || !solid.name.StartsWith("Solid_", System.StringComparison.Ordinal)) continue;
                var index = references.arraySize++;
                references.GetArrayElementAtIndex(index).objectReferenceValue = solid;
            }
            serialized.ApplyModifiedPropertiesWithoutUndo();
            EditorUtility.SetDirty(bootstrap);
        }

        // spec_farm_scene_relayout_v4: FarmTillingInputController — input de aragem/rega pelo
        // jogador (tecla [F]). Fecha gap T006 da Spec B. Refs injetadas (sem FindObjectOfType).
        // Fase 8: tambem injeta EquipmentManager para checagem real de ferramenta.
        // spec_codex_03: tambem injeta StaminaManager/TimeManager para stamina e dia reais
        // (evita que o fallback permissivo mascare o gap apos regenerar a cena).
        // arch: FarmTileGrid nao e mais injetado aqui — resolvido em runtime via DomainManagerRegistry.
        private static void CreateFarmTillingInputController(Transform playerTransform, EquipmentManager equipmentManager,
            StaminaManager staminaManager = null, TimeManager timeManager = null)
        {
            var obj = new GameObject("FarmTillingInputController");
            var controller = obj.AddComponent<FarmTillingInputController>();
            controller.EditorWire(playerTransform, equipmentManager, staminaManager, timeManager);
            EditorUtility.SetDirty(controller);
        }

        private static void EnsureFolder(string parentFolder, string childFolder)
        {
            var fullPath = $"{parentFolder}/{childFolder}";
            if (AssetDatabase.IsValidFolder(fullPath))
            {
                return;
            }

            AssetDatabase.CreateFolder(parentFolder, childFolder);
        }
    }
}
