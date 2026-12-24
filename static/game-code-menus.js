(() => {
    const menus = document.getElementById("game-code-menus");
    const dropdowns = [...menus.children];
    const cheatSetting = "Set DeusEx.JCDentonMale bCheatsEnabled";
    const enableCheats = cheatSetting + " True";
    const godMode = "God";
    const openTarget = "OpenSesame";
    const destroyTarget = "Tantalus";
    const crowbar = "WeaponCrowbar";

    // Exec names and arguments from Engine.u and DeusEx.u, cross-checked against
    // https://steamcommunity.com/sharedfiles/filedetails/?id=121284604
    const cheats = [
        ["Player", [
            ["Toggle god mode", godMode],
            ["Restore health", "AllHealth"],
            ["Restore bioelectric energy", "AllEnergy"],
            ["Refill carried ammo", "AllAmmo"],
            ["Grant credits", "AllCredits"],
            ["Grant skill points", "AllSkillPoints"],
            ["Max out skills", "AllSkills"],
            ["Install and upgrade augmentations", "AllAugs"],
            ["Breathe underwater", "Amphibious"],
            ["Become invisible", "Invisible True"],
            ["Become visible", "Invisible False"]
        ]],
        ["Movement and camera", [
            ["Fly", "Fly"],
            ["Noclip", "Ghost"],
            ["Return to walking", "Walk"],
            ["Third-person view", "BehindView True"],
            ["First-person view", "BehindView False"],
            ["Slow motion", "SloMo 0.5"],
            ["Normal game speed", "SloMo 1"]
        ]],
        ["World", [
            ["Open targeted door or device", openTarget],
            ["Toggle world freeze", "PlayersOnly"],
            ["Destroy targeted object", destroyTarget],
            ["Collect all images", "AllImages"],
            ["Open debug menu", "Legend"]
        ]]
    ];

    // Actor class names from the GOTY DeusEx.u package.
    const spawns = [
        ["Supplies", [
            ["Medkit", "MedKit"],
            ["Bioelectric cell", "BioelectricCell"],
            ["Lockpick", "Lockpick"],
            ["Multitool", "Multitool"],
            ["Augmentation canister", "AugmentationCannister"],
            ["Augmentation upgrade canister", "AugmentationUpgradeCannister"],
            ["Adaptive armor", "AdaptiveArmor"],
            ["Ballistic armor", "BallisticArmor"],
            ["Hazmat suit", "HazMatSuit"],
            ["Rebreather", "Rebreather"],
            ["Binoculars", "Binoculars"],
            ["Fire extinguisher", "FireExtinguisher"],
            ["Credits", "Credits"]
        ]],
        ["Weapons", [
            ["Pistol", "WeaponPistol"],
            ["Stealth pistol", "WeaponStealthPistol"],
            ["Assault rifle", "WeaponAssaultGun"],
            ["Assault shotgun", "WeaponAssaultShotgun"],
            ["Sawed-off shotgun", "WeaponSawedOffShotgun"],
            ["Sniper rifle", "WeaponRifle"],
            ["Mini-crossbow", "WeaponMiniCrossbow"],
            ["Riot prod", "WeaponProd"],
            ["Combat knife", "WeaponCombatKnife"],
            ["Baton", "WeaponBaton"],
            ["Crowbar", crowbar],
            ["Dragon’s Tooth sword", "WeaponNanoSword"],
            ["GEP gun", "WeaponGEPGun"],
            ["Flamethrower", "WeaponFlamethrower"],
            ["Plasma rifle", "WeaponPlasmaRifle"],
            ["LAM", "WeaponLAM"],
            ["EMP grenade", "WeaponEMPGrenade"],
            ["Gas grenade", "WeaponGasGrenade"],
            ["Scramble grenade", "WeaponNanoVirusGrenade"]
        ]],
        ["Ammo and weapon mods", [
            ["10mm ammo", "Ammo10mm"],
            ["7.62mm ammo", "Ammo762mm"],
            [".30-06 ammo", "Ammo3006"],
            ["Shotgun shells", "AmmoShell"],
            ["Darts", "AmmoDart"],
            ["Tranquilizer darts", "AmmoDartPoison"],
            ["Flare darts", "AmmoDartFlare"],
            ["Rockets", "AmmoRocket"],
            ["Plasma", "AmmoPlasma"],
            ["Napalm", "AmmoNapalm"],
            ["Laser sight", "WeaponModLaser"],
            ["Scope", "WeaponModScope"],
            ["Silencer", "WeaponModSilencer"]
        ]],
        ["Characters and bots", [
            ["NSF terrorist", "Terrorist"],
            ["MJ12 trooper", "MJ12Troop"],
            ["MJ12 commando", "MJ12Commando"],
            ["Riot cop", "RiotCop"],
            ["Medical bot", "MedicalBot"],
            ["Repair bot", "RepairBot"],
            ["Security bot", "SecurityBot2"],
            ["Spider bot", "SpiderBot"],
            ["Greasel", "Greasel"],
            ["Karkian", "Karkian"],
            ["Gray", "Gray"],
            ["Pigeon", "Pigeon"]
        ]]
    ];

    const enter = { key: "Enter" };
    const tab = { key: "Tab" };
    // Talk starts a new one-line prompt with "Say " already typed. Enter
    // submits the command and closes that prompt, so each command opens its own.
    const openPrompt = [{ key: "Backquote" }, ...Array(4).fill({ key: "Backspace" })];

    function runCommands(...commands) {
        Module.sendGameInput(commands.flatMap(text => [...openPrompt, { text }, enter]));
    }

    let invisibilityTimer = null;
    function godModeAndInvisibility() {
        runCommands(enableCheats, godMode);
        // Give the engine time to consume God before opening the next prompt.
        clearTimeout(invisibilityTimer);
        invisibilityTimer = setTimeout(() => {
            invisibilityTimer = null;
            runCommands("Invisible True");
        }, 150);
    }

    Module.cheatShortcuts = new Map([
        ["KeyY", () => runCommands(enableCheats, openTarget)],
        ["KeyP", () => runCommands(enableCheats, `Summon ${crowbar}`)],
        ["KeyI", godModeAndInvisibility],
        ["KeyU", () => runCommands(enableCheats, destroyTarget)]
    ]);

    function addGroup(parent, label) {
        const details = document.createElement("details");
        const summary = document.createElement("summary");
        const entries = document.createElement("div");
        summary.textContent = label;
        details.append(summary, entries);
        parent.append(details);
        return entries;
    }

    function addOption(parent, label, action, title = "") {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        if (title) button.title = title;
        button.addEventListener("click", () => {
            closeDropdowns();
            action();
        });
        parent.append(button);
    }

    const cheatPanel = document.getElementById("game-code-cheats");
    for (const [group, options] of cheats) {
        const entries = addGroup(cheatPanel, group);
        for (const [label, command] of options) {
            addOption(entries, label, () => runCommands(enableCheats, command), command);
        }
    }
    addOption(cheatPanel, "Enable cheats", () => runCommands(enableCheats));
    addOption(cheatPanel, "Disable cheats", () => runCommands(cheatSetting + " False"));

    const spawnPanel = document.getElementById("game-code-spawns");
    for (const [group, options] of spawns) {
        const entries = addGroup(spawnPanel, group);
        for (const [label, actor] of options) {
            const command = "Summon " + actor;
            addOption(entries, label, () => runCommands(enableCheats, command), command);
        }
    }
    addOption(spawnPanel, "All weapons", () => runCommands(enableCheats, "AllWeapons"), "AllWeapons");

    // Computer and ATM userList pairs per GOTY map, plus the inherited
    // computer defaults where a terminal has no map-specific user list.
    // Online cross-checks:
    // https://www.snakebytestudios.com/articles/gaming/how-to-deus-ex/deus-ex-codes-and-logins-appendix/
    // https://grgzone.com/games/deusex/passcodes.html
    const mapLogins = {
        "01_NYC_UNATCOHQ": ["UNATCO HQ", ["ajacobson", "calvo"], ["anavarre", "scryspc"], ["ghermann", "zeitgeist"], ["GUEST", "GUEST"], ["JCD", "bionicman"], ["jmanderley", "knight_killer"], ["jreed", "redshoes"], ["jreyes", "amigo"], ["4445001", "766321", "ATM"], ["jreed30045", "480112", "ATM"]],
        "01_NYC_UNATCOIsland": ["Liberty Island", ["GUEST", "GUEST"], ["KLloyd", "squishy"], ["NSF001", "smashthestate"], ["SATCOM", "UNATCO_001"], ["230023", "4558", "ATM"]],
        "02_NYC_Bar": ["Underworld Tavern", ["446009", "3124", "ATM"], ["312446", "1351", "ATM"], ["947761", "2867", "ATM"]],
        "02_NYC_BatteryPark": ["Battery Park", ["NSF", "righteous"]],
        "02_NYC_FreeClinic": ["Free Clinic", ["Alice_Priest", "Secretary"], ["JAllred", "Apple"]],
        "02_NYC_Hotel": ["’Ton Hotel", ["PDenton", "Chameleon"], ["551002", "3442", "ATM"], ["123456", "7890", "ATM"], ["947761", "2867", "ATM"]],
        "02_NYC_Smug": ["Smuggler’s Hideout", ["Hidden", "TrustNo1"], ["Schick", "Razor"]],
        "02_NYC_Street": ["Hell’s Kitchen Streets", ["543654", "5544", "ATM"], ["312446", "1351", "ATM"], ["947761", "2867", "ATM"], ["123456", "7890", "ATM"]],
        "02_NYC_Underground": ["Sewers", ["JSteward", "JS1357"], ["MJ12", "coupdetat"]],
        "02_NYC_Warehouse": ["Warehouse District", ["Jojo", "killemall"], ["NSF", "Righteous"], ["TFrase", "valleyforge"]],
        "03_NYC_Airfield": ["Airfield", ["security", "security"]],
        "03_NYC_AirfieldHeliBase": ["Airfield Helibase", ["etodd", "saintmary"], ["JHEARST", "CHUNKOHONEY"], ["user", "user"], ["94589", "747", "ATM"], ["69125", "532", "ATM"], ["69241", "816", "ATM"]],
        "03_NYC_BrooklynBridgeStation": ["Brooklyn Bridge Station", ["20000", "Bone", "ATM"]],
        "03_NYC_UNATCOHQ": ["UNATCO HQ", ["ajacobson", "calvo"], ["anavarre", "scryspc"], ["ghermann", "zeitgeist"], ["GUEST", "GUEST"], ["JCD", "bionicman"], ["jmanderley", "knight_killer"], ["jreyes", "amigo"], ["4445001", "766321", "ATM"], ["jreed30045", "480112", "ATM"], ["47346", "5786", "ATM"], ["982175", "2341", "ATM"], ["user", "user"]],
        "03_NYC_UNATCOIsland": ["Liberty Island", ["SATCOM", "UNATCO_001"], ["user", "user"]],
        "04_NYC_Bar": ["Underworld Tavern", ["23467", "4497", "ATM"], ["73432", "8944", "ATM"]],
        "04_NYC_Hotel": ["’Ton Hotel", ["PDenton", "Chameleon"], ["487659", "259087", "ATM"], ["572345", "98746", "ATM"], ["748506", "54857", "ATM"]],
        "04_NYC_NSFHQ": ["NSF Headquarters", ["MCOLLINS", "REVOLUTION"], ["NAPOLEON", "REVOLUTION"], ["TJEFFERSON", "NEWREVOLUTION"]],
        "04_NYC_Smug": ["Smuggler’s Hideout", ["Hidden", "TrustNo1"], ["Schick", "Razor"]],
        "04_NYC_Street": ["Hell’s Kitchen Streets", ["23345", "2334", "ATM"], ["56328", "8236", "ATM"]],
        "04_NYC_UNATCOHQ": ["UNATCO HQ", ["ajacobson", "calvo"], ["anavarre", "scryspc"], ["ghermann", "zeitgeist"], ["GUEST", "GUEST"], ["JCD", "BIONICMAN"], ["jmanderley", "knight_killer"], ["jreyes", "amigo"], ["user", "user"], ["4445001", "766321", "ATM"], ["jreed30045", "480112", "ATM"], ["47346", "5786", "ATM"], ["982175", "2341", "ATM"]],
        "04_NYC_UNATCOIsland": ["Liberty Island", ["klloyd", "target"], ["SATCOM", "UNATCO_001"]],
        "04_NYC_Underground": ["Sewers", ["MJ12", "coupdetat"]],
        "05_NYC_UNATCOHQ": ["UNATCO HQ", ["ajacobson", "calvo"], ["demiurge", "archon"], ["ghermann", "zeitgeist"], ["GUEST", "GUEST"], ["JCD", "bionicman"], ["jmanderley", "knight_killer"], ["jreed", "redshoes"], ["jreyes", "amigo"], ["scarter", "antique"]],
        "05_NYC_UNATCOIsland": ["Liberty Island", ["KLloyd", "squishy"], ["SATCOM", "UNATCO_001"]],
        "05_NYC_UNATCOMJ12lab": ["MJ12 Facility", ["dmoreau", "raptor"], ["mj12", "invader"], ["psherman", "raven"], ["raptor", "strain33"], ["valibek", "gatling"]],
        "06_HongKong_Helibase": ["MJ12 Helipad", ["TALON", "SKYEYE"]],
        "06_HongKong_MJ12lab": ["VersaLife Level 2 Labs", ["ADONOVAN", "DAMOCLES"], ["MBATES", "DAMOCLES"], ["MCHOW", "DAMOCLES"], ["MJ12", "SECURITY"], ["MLUNDQUIST", "DAMOCLES"]],
        "06_HongKong_Storage": ["VersaLife Level 1 Labs", ["MCHOW", "DAMOCLES"], ["MJ12", "SECURITY"], ["MJ12", "RESEARCH"], ["MLUNDQUIST", "DAMOCLES"]],
        "06_HongKong_TongBase": ["Tong’s Base", ["JCDenton", "sanctuary"]],
        "06_HongKong_VersaLife": ["VersaLife Offices", ["ALL_SHIFTS", "DATA_ENTRY"], ["ALL_SHIFTS", "SARAH_STERN"], ["ALL_SHIFTS", "idoru"], ["DESTINY_SAVANNAH", "INTERNAL_SECURITY"], ["DSavannah", "RECEPTION"], ["INTERNAL_SECURITY", "SARAH_STERN"], ["SARAH_STERN", "INTERNAL_SECURITY"], ["TEAM_WATCHDOG", "INTERNAL_SECURITY"], ["WGibson", "Idoru"]],
        "06_HongKong_WanChai_Garage": ["Canal Road Tunnel", ["2360400", "226", "ATM"]],
        "06_HongKong_WanChai_Market": ["Wan Chai Market", ["GQUICK", "VICKY_CHEN"], ["TAM", "DRAGON"], ["TTONG", "623RA"], ["8326942", "7797", "ATM"]],
        "06_HongKong_WanChai_Street": ["Tonnochi Road", ["FLYBOY", "5X5"], ["MCHOW", "INSURGENT"], ["QUEENSTOWER", "SECURITY"]],
        "06_HongKong_WanChai_Underworld": ["Lucky Money and Quick Stop", ["CODE322", "DAYSHIFT"], ["CODE323", "NIGHTSHIFT"], ["LUCKYMONEY", "REDARROW"], ["Management", "CODE324"], ["2332316", "1608", "ATM"]],
        "08_NYC_FreeClinic": ["Free Clinic", ["Alice_Priest", "Secretary"], ["JAllred", "Apple"]],
        "08_NYC_Hotel": ["’Ton Hotel", ["PDenton", "Chameleon"], ["543654", "55443", "ATM"], ["123456", "7890", "ATM"]],
        "08_NYC_Smug": ["Smuggler’s Hideout", ["Hidden", "TrustNo1"], ["Schick", "Razor"]],
        "08_NYC_Underground": ["Sewers", ["MJ12", "coupdetat"]],
        "09_NYC_Dockyard": ["Brooklyn Naval Shipyard", ["Brenda", "USNAdmin"], ["FBaggins", "Mordor"], ["Josy", "USNAdmin"], ["Shania", "USNAdmin"], ["USFEMA", "SECURITY"], ["Walton", "Simons"]],
        "09_NYC_Graveyard": ["Graveyard", ["SDowd", "Illuminati"]],
        "09_NYC_Ship": ["PRCS Wall Cloud", ["KZhao", "Captain"], ["root", "reindeerflotilla"], ["SECURITY", "Brooklyn"], ["ShipOps", "WallCloud"], ["Walton", "Simons"], ["security", "security"]],
        "09_NYC_ShipBelow": ["PRCS Wall Cloud Below Decks", ["KZhao", "Captain"], ["PumpControl", "Flush"], ["root", "reindeerflotilla"]],
        "09_NYC_ShipFan": ["Submarine Facility", ["SECURITY", "Brooklyn"], ["Walton", "Simons"]],
        "10_Paris_Catacombs": ["Paris Denfert-Rochereau", ["rzelazny", "shadowjack"], ["security", "security"], ["2221969", "dullbill", "ATM"]],
        "10_Paris_Catacombs_Tunnels": ["Catacombs Tunnels", ["Hela", "Ragnarok"]],
        "10_Paris_Chateau": ["DuClare Château", ["bduclare", "nico_devil"], ["bduclare", "nico_angel"], ["nicolette", "chad"]],
        "10_Paris_Metro": ["Paris Métro", ["streetstation17", "werewolf"], ["005133", "salem008", "ATM"], ["001506", "naga066", "ATM"], ["002639", "aramis01", "ATM"], ["004418", "morbus13", "ATM"], ["user", "user"]],
        "11_Paris_Cathedral": ["Templar Cathedral", ["34501", "08711"], ["mj12", "mj12"], ["SportingGoodsSecurity", "SportingGoodsSecurity"]],
        "11_Paris_Everett": ["Everett’s Home", ["meverett", "pynchon"]],
        "11_Paris_Underground": ["Paris Metro Station", ["567001", "wyrdred08", "ATM"]],
        "12_Vandenberg_Cmd": ["Vandenberg Command", ["command", "zebra42"], ["tbaker", "dalek"], ["user", "user"]],
        "12_Vandenberg_Computer": ["Vandenberg Computer Building", ["command", "zebra42"], ["GSavage", "Tiffany"], ["jtaylor", "#214"]],
        "12_Vandenberg_Tunnels": ["Vandenberg Tunnels", ["Tunnel01", "Omega2a"]],
        "14_OceanLab_Lab": ["Ocean Lab", ["Kraken", "Oceanguard"], ["MBHaggerty", "madcat"], ["Oceanguard", "Kraken"], ["YIkagi", "doraemon"]],
        "14_OceanLab_UC": ["Ocean Lab Universal Constructor", ["mj12", "skywalker"], ["user", "user"]],
        "14_Oceanlab_Silo": ["Missile Silo", ["Elder", "Armageddon"]],
        "14_Vandenberg_Sub": ["Submarine Base", ["APinkerton", "Antennapedia"], ["tech", "sharkman"]],
        "15_Area51_Bunker": ["Area 51 Bunker", ["a51", "xx15yz"], ["security", "security"]],
        "15_Area51_Entrance": ["Area 51 Entrance", ["security", "security"]],
        "15_Area51_Final": ["Area 51 Sector 4", ["Area51", "bravo13"], ["jshears", "momerath"]],
        "15_Area51_Page": ["Area 51 Sector 3", ["graytest", "Lab12"], ["Icarus", "panopticon"], ["page", "uberalles"], ["security", "security"]]
    };
    const passwordPanel = document.getElementById("game-code-passwords");
    const passwordDropdown = passwordPanel.parentElement;
    const currentLogins = document.createElement("div");
    passwordPanel.append(currentLogins);
    const allLevels = addGroup(passwordPanel, "All levels");
    const defaults = addGroup(allLevels, "Default terminal logins");

    function addLogin(parent, username, password, device) {
        const credentials = `${username} / ${password}`;
        const label = device ? `${device} ${credentials}` : credentials;
        addOption(parent, label, () => {
            Module.sendGameInput([{ text: username }, tab, { text: password }, enter]);
        });
    }

    addLogin(defaults, "user", "user");
    addLogin(defaults, "security", "security");
    const missions = new Map();
    const loginsByMap = new Map();
    for (const [map, [label, ...logins]] of Object.entries(mapLogins)) {
        loginsByMap.set(map.toLowerCase(), logins);
        const mission = map.slice(0, 2);
        if (!missions.has(mission)) {
            missions.set(mission, addGroup(allLevels, `Mission ${Number(mission)}`));
        }
        const level = addGroup(missions.get(mission), label);
        for (const login of logins) addLogin(level, ...login);
    }

    const parameters = new URL(document.baseURI).searchParams;
    const level = parameters.get("level");
    // Reuse the player's shortcut mapping so demo and streaming URLs agree.
    const shortcutMap = typeof startMaps !== "undefined" &&
        Object.prototype.hasOwnProperty.call(startMaps, level) ? startMaps[level] : "";
    let activeMap = parameters.get("map") || shortcutMap;
    function showMapLogins() {
        currentLogins.replaceChildren();
        const logins = loginsByMap.get(activeMap.toLowerCase());
        if (logins) {
            for (const login of logins) addLogin(currentLogins, ...login);
        } else {
            const message = document.createElement("p");
            message.textContent = "No passwords listed for this level.";
            currentLogins.append(message);
        }
    }
    const previousRuntimeInitialized = Module.onRuntimeInitialized;
    Module.onRuntimeInitialized = () => {
        // The streaming build calls releaseAsset after C++ reads a package,
        // including local snapshots read when restoring a level.
        const releaseAsset = Module.releaseAsset;
        const currentSaveDirectory = `${userRoot}/deusex/Save/Current/`;
        Module.releaseAsset = path => {
            releaseAsset(path);
            const map = /^\/game\/Maps\/([^/]+)\.dx$/i.exec(path);
            const savedMap = path.startsWith(currentSaveDirectory)
                ? /^([^/]+)\.dxs$/i.exec(path.slice(currentSaveDirectory.length))
                : null;
            if (map || savedMap) {
                const loadedMap = (map || savedMap)[1];
                if (loadedMap.toLowerCase() === activeMap.toLowerCase()) return;
                activeMap = loadedMap;
                if (passwordDropdown.open) showMapLogins();
            }
        };
        previousRuntimeInitialized?.();
    };

    function closeDropdowns(except) {
        for (const dropdown of dropdowns) {
            if (dropdown !== except) dropdown.open = false;
        }
    }

    for (const dropdown of dropdowns) {
        dropdown.firstElementChild.addEventListener("click", () => {
            closeDropdowns(dropdown);
            if (dropdown === passwordDropdown && !dropdown.open) {
                allLevels.parentElement.open = false;
                showMapLogins();
            }
        });
    }
    document.addEventListener("click", event => {
        if (!menus.contains(event.target)) closeDropdowns();
    });
    // SDL listens on window. Let the browser handle focus and activation while
    // any of the disclosure controls or their buttons has focus.
    for (const type of ["keydown", "keyup", "keypress"]) {
        menus.addEventListener(type, event => {
            event.stopPropagation();
            const open = dropdowns.find(dropdown => dropdown.open);
            if (type === "keydown" && event.key === "Escape" && open) {
                event.preventDefault();
                closeDropdowns();
                open.firstElementChild.focus();
            }
        });
    }
    Module.postRun.push(() => { menus.disabled = false; });
})();
