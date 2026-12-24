"""Tire de Football Manager (fmastra) les données allégées du jeu : clubs, concurrents par poste, salaires, sélections,
tenues et écussons. À relancer seulement quand les CSV changent :

    python tools/build_data.py CHEMIN_DE_FMASTRA              tout (un quart d'heure)
    python tools/build_data.py CHEMIN_DE_FMASTRA --selections   data/world.json et les tenues des sélections (dix secondes)
    python tools/build_data.py CHEMIN_DE_FMASTRA --sans-images  seulement data/world.json

Les pays, les divisions et les nationalités se choisissent dans `monde.py`.
Demande numpy, Pillow, et Node pour les couleurs des bandeaux.
"""
import base64
import csv
import io
import json
import re
import shutil
import statistics
import subprocess
import sys
from collections import Counter, defaultdict
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image

from monde import NATIONS, NOMS, PAYS, PLUS

HERE = Path(__file__).resolve().parent.parent
SOURCE = Path(sys.argv[1] if len(sys.argv) > 1 else HERE.parent).resolve()
sys.path.insert(0, str(SOURCE / "src"))
from api.kit_character import render_character  # noqa: E402
from api.kit_images import PATTERN_COUNT  # noqa: E402

POSITIONS = {
    "GB": ["Goalkeeper"], "DD": ["DefenderRight"], "DC": ["DefenderCentral"], "DG": ["DefenderLeft"],
    "MDC": ["DefensiveMidfielderCentral"], "MC": ["MidfielderCentral"], "MOC": ["AttackingMidfielderCentral"],
    "AILD": ["AttackingMidfielderRight", "MidfielderRight"], "AILG": ["AttackingMidfielderLeft", "MidfielderLeft"],
    "BU": ["AttackerCentral"],
}


# Les pays dont les CSV donnent les effectifs complets.
WEST = {"FR", "EN", "ES", "IT", "DE", "PT", "NL", "BE", "TR", "SA"}


def cup_code(country):
    """La pastille d'une coupe nationale ; CM est prise par la Coupe du monde."""
    letter = country[0].translate(str.maketrans("ÉÎ", "EI"))
    return "CN" if letter == "M" else f"C{letter}"


def rows(name):
    with open(SOURCE / "data" / name, encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle, delimiter=";"))


def number(value):
    return int(float(value or 0))


def shown_name(player):
    if player["CommonName"]:
        return player["CommonName"]
    return f"{player['FirstName']} {player['LastName']}".strip() or player["Name"]


def palette(team, garment):
    colours = tuple(team[f"{garment}{rank}ColorRGB"] for rank in ("Major", "Minor", "Third"))
    fallback = team["HomeKitMajorColorRGB"] or "#808080"
    return tuple(colour or fallback for colour in colours)


def webp(image, quality):
    output = io.BytesIO()
    image.save(output, format="WEBP", quality=quality, method=6)
    return output.getvalue()


def hero_colours(teams):
    script = """
      globalThis.document??={documentElement:{dataset:{}},addEventListener(){},querySelector(){}};globalThis.window??=globalThis;
      globalThis.localStorage??={getItem(){},setItem(){}};
      const {heroColors}=await import(process.argv[1]);let input='';for await(const part of process.stdin)input+=part;
      const keys=['field','ink','sash','field-hi','field-lo','shade','trim','sash-opacity'],out={};
      for(const [id,major,minor,trims] of JSON.parse(input)){const css=Object.fromEntries(heroColors(major,minor,null,trims).split(';').map(x=>x.split(/:(.*)/s)));
        out[id]=keys.map(k=>css['--hero-'+k]);}
      console.log(JSON.stringify(out));"""
    data = [[c["UID"], c["HomeKitMajorColorRGB"], c["HomeKitMinorColorRGB"],
             [c["HomeKitThirdColorRGB"], c["HomeShortsMajorColorRGB"], c["HomeSocksMajorColorRGB"]]] for c in teams]
    result = subprocess.run(["node", "--input-type=module", "-e", script, (SOURCE / "web/club-hero.js").as_uri()],
                            input=json.dumps(data), capture_output=True, text=True, check=True, encoding="utf-8")
    return json.loads(result.stdout)


def outline(picture):
    """Le contour du joueur est le même sous tous les maillots : on le range à part, une fois, et l'image s'en passe.
    Hors du contour, du gris, qui ne pèse presque rien ; trois pixels de bord prolongent les couleurs pour que rien ne bave."""
    pixels = np.asarray(picture.convert("RGBA"))
    alpha, known = pixels[..., 3], pixels[..., 3] > 0
    body = pixels[..., :3] * known[..., None].astype(float)
    for _ in range(3):
        total, count = np.zeros_like(body), np.zeros(known.shape)
        for step in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            near = np.roll(known, step, (0, 1))
            total += np.roll(body, step, (0, 1)) * near[..., None]
            count += near
        edge = ~known & (count > 0)
        body[edge] = total[edge] / count[edge][:, None]
        known = known | edge
    body[~known] = 128
    return Image.fromarray(body.round().astype(np.uint8)), alpha


def character(team, **wearer):
    pattern = number(team["HomeKitID"])
    body, alpha = outline(Image.open(io.BytesIO(render_character(
        pattern if 1 <= pattern <= PATTERN_COUNT else 1, palette(team, "HomeKit"), palette(team, "HomeShorts"),
        palette(team, "HomeSocks"), **wearer))))
    return webp(body, 60), alpha


def selection_picture(nation):
    return character(nation, nation=nation["code"])


def pictures(club):
    body, alpha = character(club, club_id=number(club["UID"]))
    out, source = [body], SOURCE / f"web/clubs/TCM1_{club['UID']}.png"
    if source.exists():  # sans écusson, le jeu en dessine un aux couleurs du club
        crest = Image.open(source).convert("RGBA")
        crest.thumbnail((144, 144), Image.LANCZOS)
        out.append(webp(crest, 82))
    return [base64.b64encode(image).decode() for image in out], alpha.tobytes()


def fitted(points):
    """La droite des moindres carrés."""
    slope, base = np.polyfit([x for x, _ in points], [y for _, y in points], 1)
    return lambda x: base + slope * x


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

    # Hors d'Europe de l'Ouest, les CSV ne connaissent qu'une poignée de joueurs par club : la réputation dit le reste.
    top = lambda club: statistics.mean(p["ca"] for p in sorted(by_club[club["UID"]], key=lambda p: -p["ca"])[:14])
    expected = fitted([(number(c["Reputation"]), top(c)) for c in all_clubs if c["IsWomen"] == "False" and c["DivisionUID"]
                       and len(by_club[c["UID"]]) >= 18 and number(c["Reputation"]) >= 2500])

    complete = {uid for country in WEST for _, uids, *_ in PAYS[country]["divisions"] for uid in uids.split()}

    def strength(club):
        if club["DivisionUID"] in complete:
            return top(club)
        known = min(1, len(by_club[club["UID"]]) / 14)
        return known * top(club) + (1 - known) * expected(number(club["Reputation"])) if known else expected(number(club["Reputation"]))

    chosen, divisions = [], []
    for country, place in PAYS.items():
        for tier, (name, uids, *chip) in enumerate(place["divisions"], 1):
            code = f"{country}{tier}"
            members = [c for c in all_clubs if c["DivisionUID"] in uids.split() and c["IsWomen"] == "False"
                       and (len(by_club[c["UID"]]) >= 5 or country not in WEST and c["HasHomeKitData"] == "True")]
            if code in PLUS:
                kept = {c["UID"] for c in sorted(members, key=lambda c: -number(c["Reputation"]))[:PLUS[code]]}
                members = [c for c in members if c["UID"] in kept]
            chosen += [(code, club) for club in members]
            # Le rang d'un championnat dans le monde : 1 les grands, 2 les moyens, 3 les petits, 4 les oubliés.
            middle = statistics.median(strength(c) for c in members)
            divisions.append({"id": code, "pays": country, "etage": tier, "nom": name, "code": chip[0] if chip else f"D{tier}",
                              "rang": 1 if middle >= 129.5 and country in WEST else 2 if middle >= 114 else 3 if middle >= 100 else 4})
    colours = hero_colours([club for _, club in chosen])

    short = Counter(re.sub(r" \([A-Z]{3}\)$", "", club["ShortName"]) for _, club in chosen)

    def called(club):
        plain = re.sub(r" \([A-Z]{3}\)$", "", club["ShortName"])
        return plain if short[plain] == 1 else club["ShortName"]

    clubs, packs = [], defaultdict(dict)
    for code, club in chosen:
        squad = sorted(by_club[club["UID"]], key=lambda p: -p["ca"])
        rivals = {}
        for position in POSITIONS:
            best = [p for p in squad if suits(p, position)][:3]
            if best:
                rivals[position] = [[shown_name(p), p["ca"], p["born"]] for p in best]
        clubs.append({"id": number(club["UID"]), "nom": called(club), "div": code, "rep": number(club["Reputation"]),
                      "force": round(strength(club), 1), "formation": number(club["YouthFacilities"]),
                      "couleurs": colours[club["UID"]], "postes": rivals})
    selections = {r["code"]: {**r, "UID": r["code"]} for r in rows("nations.csv")}
    selections = {code: selections[nation["fifa"]] for code, nation in NATIONS.items()}
    if not {"--sans-images", "--selections"} & set(sys.argv):
        with ProcessPoolExecutor(3) as pool:
            shapes = set()
            for (code, club), (images, shape) in zip(chosen, pool.map(pictures, [club for _, club in chosen], chunksize=8)):
                packs[code][club["UID"]] = images
                shapes.add(shape)
        assert len(shapes) == 1, "le contour change d'un maillot à l'autre"
        outlined = np.frombuffer(shapes.pop(), np.uint8).reshape(-1, 298)
        Image.merge("RGB", [Image.fromarray(outlined)] * 3).save(HERE / "img/contour.png", optimize=True)
        for code, content in packs.items():
            (HERE / f"data/packs/{code}.json").write_text(json.dumps(content, separators=(",", ":")), encoding="utf-8")
    if "--sans-images" not in sys.argv:
        shape = np.asarray(Image.open(HERE / "img/contour.png"))[..., 0]
        (HERE / "data/selections").mkdir(exist_ok=True)
        with ProcessPoolExecutor(3) as pool:
            for code, (image, alpha) in zip(selections, pool.map(selection_picture, selections.values())):
                assert (alpha == shape).all(), f"{code} : le contour n'est pas celui des clubs"
                (HERE / f"data/selections/{code}.webp").write_bytes(image)
    for flag in {x["drapeau"] for x in (*PAYS.values(), *NATIONS.values()) if x.get("drapeau")}:
        shutil.copyfile(SOURCE / f"web/flags/{flag}.svg", HERE / f"img/{flag}.svg")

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
    # Le niveau du sixième joueur d'un pays à son poste, d'après son classement : pour les pays que les CSV connaissent mal.
    pools = defaultdict(list)
    for player in players:
        pools[player["Nation"].split(" / ")[0]].append(player)
    known = {code: name for code, name in ((n["fifa"], PAYS.get(k, n)["nom"]) for k, n in NATIONS.items())}
    ladder = {pos: [] for pos in POSITIONS}
    for fifa, name in known.items():
        if len(pools[name]) >= 150:
            for pos in POSITIONS:
                ladder[pos].append((points[fifa], statistics.mean(sorted((p["ca"] for p in pools[name] if suits(p, pos)), reverse=True)[1:4])))
    ladder = {pos: fitted(pairs) for pos, pairs in ladder.items()}

    def common(values, least, most):
        return [n for n, _ in Counter(v for v in values if 2 < len(v) < most and " " not in v).most_common(least)]

    nations, shirts = {}, hero_colours(selections.values())
    for code, nation in NATIONS.items():
        place = PAYS.get(code, nation)
        locals_, rank = pools[place["nom"]], points[nation["fifa"]]
        best = {}
        for pos in POSITIONS:
            real = sorted((p["ca"] for p in locals_ if suits(p, pos)), reverse=True)[:6]
            guess = [round(max(62, ladder[pos](rank) + gap)) for gap in (4, 0, -4, -8, -11, -14)]
            best[pos] = real if len(locals_) >= 150 else sorted((max(r, g) for r, g in zip(real + [0] * 6, guess)), reverse=True)
        first = common((p["FirstName"] for p in locals_), 60, 11)
        last = common((p["LastName"] for p in locals_), 160, 12)
        for names, extra in zip((first, last), NOMS.get(code, ("", ""))):
            names += [n for n in extra.split() if n not in names]
        assert len(first) >= 12 and len(last) >= 12, f"{code} : {len(first)} prénoms, {len(last)} noms"
        nations[code] = {"nom": nation.get("montre", place["nom"]), "fifa": nation["fifa"], "drapeau": place["drapeau"],
                         "debut": nation["debut"] or code, "continent": place["continent"], "points": rank,
                         "couleurs": shirts[nation["fifa"]],
                         "centres": nation["centres"], "exil": nation["exil"], "niveaux": best, "prenoms": first, "noms": last}
    countries = {code: {"nom": p["nom"], "drapeau": p["drapeau"], "continent": p["continent"],
                        "coupe": [p["code"] or cup_code(p["nom"]), f"Coupe {p['coupe']}"], "places": p["places"],
                        "paie": p["paie"], "filieres": p["filieres"]} for code, p in PAYS.items()}
    ranked = sorted(points.items(), key=lambda item: -item[1])[:48]
    world = {"pays": countries, "divisions": divisions, "clubs": clubs, "salaires": curve(wages), "valeurs": curve(values), "nations": nations,
             "selections": [[code, labels.get(code, code), round(p)] for code, p in ranked]}
    (HERE / "data/world.json").write_text(json.dumps(world, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(len(clubs), "clubs,", Counter(c["div"] for c in clubs))


if __name__ == "__main__":
    main()
