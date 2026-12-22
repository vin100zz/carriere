"""Tire de Football Manager (fmastra) les données allégées du jeu : clubs, concurrents par poste, salaires, sélections,
tenues et écussons. À relancer seulement quand les CSV changent :

    python tools/build_data.py CHEMIN_DE_FMASTRA

Demande numpy, Pillow, et Node pour les couleurs des bandeaux.
"""
import base64
import csv
import io
import json
import statistics
import subprocess
import sys
from collections import Counter, defaultdict
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent.parent
SOURCE = Path(sys.argv[1] if len(sys.argv) > 1 else HERE.parent).resolve()
sys.path.insert(0, str(SOURCE / "src"))
from api.kit_character import render_character  # noqa: E402
from api.kit_images import PATTERN_COUNT  # noqa: E402

# Code, pays, étage, nom, DivisionUID, pastille.
DIVISIONS = [
    ("FR1", "FR", 1, "Ligue 1", "16", "L1"), ("FR2", "FR", 2, "Ligue 2", "17", "L2"), ("FR3", "FR", 3, "National", "18", "L3"),
    ("EN1", "EN", 1, "Premier League", "11", "D1"), ("EN2", "EN", 2, "Championship", "12", "D2"),
    ("ES1", "ES", 1, "La Liga", "67", "D1"), ("ES2", "ES", 2, "La Liga 2", "68", "D2"),
    ("IT1", "IT", 1, "Serie A", "32", "D1"), ("IT2", "IT", 2, "Serie B", "33", "D2"),
    ("DE1", "DE", 1, "Bundesliga", "22", "D1"), ("DE2", "DE", 2, "Bundesliga 2", "23", "D2"),
    ("PT1", "PT", 1, "Primeira Liga", "60", "D1"), ("NL1", "NL", 1, "Eredivisie", "29", "D1"),
    ("BE1", "BE", 1, "Pro League", "1", "D1"), ("TR1", "TR", 1, "Süper Lig", "130286", "D1"),
    ("SA1", "SA", 1, "Saudi Pro League", "7920263", "D1"),
]
# Les nationalités au choix : nom dans les CSV, code FIFA, drapeau, pays où l'on débute, continent.
NATIONS = {
    "FR": ("France", "FRA", "fr", "FR", "EU"), "EN": ("Angleterre", "ENG", "gb-eng", "EN", "EU"),
    "ES": ("Espagne", "ESP", "es", "ES", "EU"), "IT": ("Italie", "ITA", "it", "IT", "EU"),
    "DE": ("Allemagne", "GER", "de", "DE", "EU"), "PT": ("Portugal", "POR", "pt", "PT", "EU"),
    "NL": ("Pays-Bas", "NED", "nl", "NL", "EU"), "BE": ("Belgique", "BEL", "be", "BE", "EU"),
    "TR": ("Turquie", "TUR", "tr", "TR", "EU"), "BR": ("Brésil", "BRA", "br", "PT", "AM"),
    "AR": ("Argentine", "ARG", "ar", "ES", "AM"), "MA": ("Maroc", "MAR", "ma", "FR", "AF"),
    "SN": ("Sénégal", "SEN", "sn", "FR", "AF"), "CI": ("Côte d'Ivoire", "CIV", "ci", "FR", "AF"),
    "DZ": ("Algérie", "ALG", "dz", "FR", "AF"),
}
POSITIONS = {
    "GB": ["Goalkeeper"], "DD": ["DefenderRight"], "DC": ["DefenderCentral"], "DG": ["DefenderLeft"],
    "MDC": ["DefensiveMidfielderCentral"], "MC": ["MidfielderCentral"], "MOC": ["AttackingMidfielderCentral"],
    "AILD": ["AttackingMidfielderRight", "MidfielderRight"], "AILG": ["AttackingMidfielderLeft", "MidfielderLeft"],
    "BU": ["AttackerCentral"],
}


def rows(name):
    with open(SOURCE / "data" / name, encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle, delimiter=";"))


def number(value):
    return int(float(value or 0))


def shown_name(player):
    if player["CommonName"]:
        return player["CommonName"]
    return f"{player['FirstName']} {player['LastName']}".strip() or player["Name"]


def palette(club, garment):
    colours = tuple(club[f"{garment}{rank}ColorRGB"] for rank in ("Major", "Minor", "Third"))
    fallback = club["HomeKitMajorColorRGB"] or "#808080"
    return tuple(colour or fallback for colour in colours)


def webp(image, quality):
    output = io.BytesIO()
    image.save(output, format="WEBP", quality=quality, method=6)
    return base64.b64encode(output.getvalue()).decode()


def hero_colours(clubs):
    script = """
      globalThis.document??={documentElement:{dataset:{}},addEventListener(){},querySelector(){}};globalThis.window??=globalThis;
      globalThis.localStorage??={getItem(){},setItem(){}};
      const {heroColors}=await import(process.argv[1]);let input='';for await(const part of process.stdin)input+=part;
      const keys=['field','ink','sash','field-hi','field-lo','shade','trim','sash-opacity'],out={};
      for(const [id,major,minor,trims] of JSON.parse(input)){const css=Object.fromEntries(heroColors(major,minor,null,trims).split(';').map(x=>x.split(/:(.*)/s)));
        out[id]=keys.map(k=>css['--hero-'+k]);}
      console.log(JSON.stringify(out));"""
    data = [[c["UID"], c["HomeKitMajorColorRGB"], c["HomeKitMinorColorRGB"],
             [c["HomeKitThirdColorRGB"], c["HomeShortsMajorColorRGB"], c["HomeSocksMajorColorRGB"]]] for c in clubs]
    result = subprocess.run(["node", "--input-type=module", "-e", script, (SOURCE / "web/club-hero.js").as_uri()],
                            input=json.dumps(data), capture_output=True, text=True, check=True, encoding="utf-8")
    return json.loads(result.stdout)


def pictures(club):
    pattern = number(club["HomeKitID"])
    picture = Image.open(io.BytesIO(render_character(
        pattern if 1 <= pattern <= PATTERN_COUNT else 1, palette(club, "HomeKit"), palette(club, "HomeShorts"),
        palette(club, "HomeSocks"), number(club["UID"]))))
    crest = Image.open(SOURCE / f"web/clubs/TCM1_{club['UID']}.png").convert("RGBA")
    crest.thumbnail((144, 144), Image.LANCZOS)
    return [webp(picture, 80), webp(crest, 82)]


def main():
    all_clubs, players = rows("clubs.csv"), [p for p in rows("players.csv") if p["IsPlayerStaff"] == "False"]
    by_club = defaultdict(list)
    for player in players:
        player["ca"] = number(player["CurrentAbility"])
        player["born"] = number(player["DateOfBirth"][:4])
        if player["ClubUID"]:
            by_club[player["ClubUID"]].append(player)

    def suits(player, position, least=15):
        return max(number(player[f"Position_{name}"]) for name in POSITIONS[position]) >= least

    chosen, divisions = [], []
    for code, country, tier, name, uid, chip in DIVISIONS:
        members = [c for c in all_clubs if c["DivisionUID"] == uid and c["IsWomen"] == "False" and len(by_club[c["UID"]]) >= 5]
        chosen += [(code, club) for club in members]
        divisions.append({"id": code, "pays": country, "etage": tier, "nom": name, "code": chip})
    colours = hero_colours([club for _, club in chosen])

    clubs, packs = [], defaultdict(dict)
    for code, club in chosen:
        squad = sorted(by_club[club["UID"]], key=lambda p: -p["ca"])
        strength = statistics.mean(p["ca"] for p in squad[:14])
        rivals = {}
        for position in POSITIONS:
            best = [p for p in squad if suits(p, position)][:3]
            rivals[position] = [[shown_name(p), p["ca"], p["born"]] for p in best]
        clubs.append({"id": number(club["UID"]), "nom": club["ShortName"], "div": code, "rep": number(club["Reputation"]),
                      "force": round(strength, 1), "formation": number(club["YouthFacilities"]),
                      "couleurs": colours[club["UID"]], "postes": rivals})
    with ProcessPoolExecutor() as pool:
        for (code, club), images in zip(chosen, pool.map(pictures, [club for _, club in chosen], chunksize=8)):
            packs[code][club["UID"]] = images
    for code, content in packs.items():
        (HERE / f"data/packs/{code}.json").write_text(json.dumps(content, separators=(",", ":")), encoding="utf-8")

    # Salaire mensuel et valeur médians par tranche de dix points de niveau.
    wages, values = defaultdict(list), defaultdict(list)
    for player in players:
        if number(player["WeeklyWage"]):
            wages[player["ca"] // 10 * 10].append(number(player["WeeklyWage"]) * 52 / 12)
        if number(player["Value"]):
            values[player["ca"] // 10 * 10].append(number(player["Value"]))
    curve = lambda table: [[k + 5, round(statistics.median(table[k]))] for k in sorted(table) if 60 <= k <= 180]

    points = {r["code"]: float(r["points"]) for r in rows("classement_fifa.csv")}
    labels = {r["code"]: r["label"] for r in rows("nations.csv")}
    nations = {}
    for code, (name, fifa, flag, start, continent) in NATIONS.items():
        locals_ = [p for p in players if p["Nation"].split(" / ")[0] == name]
        best = {pos: sorted((p["ca"] for p in locals_ if suits(p, pos)), reverse=True)[:6] for pos in POSITIONS}
        first = [n for n, _ in Counter(p["FirstName"] for p in locals_ if 2 < len(p["FirstName"]) < 11 and " " not in p["FirstName"]).most_common(60)]
        last = [n for n, _ in Counter(p["LastName"] for p in locals_ if 2 < len(p["LastName"]) < 12 and " " not in p["LastName"]).most_common(160)]
        nations[code] = {"nom": name, "fifa": fifa, "drapeau": flag, "debut": start, "continent": continent, "points": points[fifa],
                         "niveaux": best, "prenoms": first, "noms": last}
    ranked = sorted(points.items(), key=lambda item: -item[1])[:48]
    world = {"divisions": divisions, "clubs": clubs, "salaires": curve(wages), "valeurs": curve(values), "nations": nations,
             "selections": [[code, labels.get(code, code), round(p)] for code, p in ranked]}
    (HERE / "data/world.json").write_text(json.dumps(world, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(len(clubs), "clubs,", Counter(c["div"] for c in clubs))


if __name__ == "__main__":
    main()
