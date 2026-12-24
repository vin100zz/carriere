"""La carte du football que raconte le jeu : les pays où l'on joue, leurs divisions, vers où partent leurs joueurs, et
les nationalités au choix. `build_data.py` la croise avec les CSV de fmastra."""

# Un pays où l'on joue. `nom` : celui des CSV. `coupe` : la fin de « Coupe … ». `paie` : ce que vaut un salaire là-bas,
# à niveau égal. `filieres` : où l'on recrute ses joueurs, le chemin le plus fréquenté d'abord. `places` : les qualifiés
# pour chaque coupe continentale, en cumulé. `divisions` : nom, DivisionUID (plusieurs s'il faut les réunir), pastille.
def pays(nom, drapeau, continent, coupe, places, divisions, paie=1, filieres="", code=None):
    return dict(nom=nom, drapeau=drapeau, continent=continent, coupe=coupe, places=places, divisions=divisions, paie=paie,
                filieres=filieres.split(), code=code)


UEFA = lambda a, b, c: [["C1", a], ["C3", b], ["C4", c]]
CONMEBOL = lambda a, b: [["LI", a], ["SU", b]]
ASIE, AFRIQUE, NORD = (lambda n: [["LA", n]]), (lambda n: [["LF", n]]), (lambda n: [["LN", n]])

PAYS = {
    "FR": pays("France", "fr", "EU", "de France", UEFA(4, 5, 6), [("Ligue 1", "16", "L1"), ("Ligue 2", "17", "L2"), ("National", "18", "L3")]),
    "EN": pays("Angleterre", "gb-eng", "EU", "d’Angleterre", UEFA(4, 6, 7), [("Premier League", "11"), ("Championship", "12")]),
    "ES": pays("Espagne", "es", "EU", "d’Espagne", UEFA(4, 6, 7), [("La Liga", "67"), ("La Liga 2", "68")], code="CE"),
    "IT": pays("Italie", "it", "EU", "d’Italie", UEFA(4, 6, 7), [("Serie A", "32"), ("Serie B", "33")], code="CI"),
    "DE": pays("Allemagne", "de", "EU", "d’Allemagne", UEFA(4, 6, 7), [("Bundesliga", "22"), ("Bundesliga 2", "23")]),
    "PT": pays("Portugal", "pt", "EU", "du Portugal", UEFA(2, 3, 4), [("Primeira Liga", "60")]),
    "NL": pays("Pays-Bas", "nl", "EU", "des Pays-Bas", UEFA(2, 3, 4), [("Eredivisie", "29")], code="CP"),
    "BE": pays("Belgique", "be", "EU", "de Belgique", UEFA(2, 3, 4), [("Pro League", "1")]),
    "TR": pays("Turquie", "tr", "EU", "de Turquie", UEFA(2, 3, 4), [("Süper Lig", "130286")]),
    "SA": pays("Arabie saoudite", "sa", "AS", "du Roi", ASIE(3), [("Saudi Pro League", "7920263")], 3.5, code="CR"),

    "SE": pays("Suède", "se", "EU", "de Suède", UEFA(1, 1, 3), [("Allsvenskan", "50"), ("Superettan", "52")], .8, "NL DK BE DE IT EN AT"),
    "NO": pays("Norvège", "no", "EU", "de Norvège", UEFA(1, 2, 3), [("Eliteserien", "1300397")], .85, "NL DK BE DE AT EN IT"),
    "DK": pays("Danemark", "dk", "EU", "du Danemark", UEFA(1, 2, 3), [("Superliga", "6")], .9, "DE NL BE EN IT FR"),
    "CH": pays("Suisse", "ch", "EU", "de Suisse", UEFA(1, 2, 3), [("Super League", "137889")], 1, "DE IT FR BE AT EN"),
    "AT": pays("Autriche", "at", "EU", "d’Autriche", UEFA(1, 2, 3), [("Bundesliga", "136543")], .95, "DE IT CH BE EN NL"),
    "SC": pays("Écosse", "gb-sct", "EU", "d’Écosse", UEFA(1, 2, 3), [("Premiership", "45")], .9, "EN IT DE NL"),
    "GR": pays("Grèce", "gr", "EU", "de Grèce", UEFA(1, 2, 4), [("Super League", "129650")], .9, "IT DE TR PT EN BE"),
    "CZ": pays("République tchèque", "cz", "EU", "de Tchéquie", UEFA(1, 2, 4), [("1. Liga", "131287")], .65, "DE AT IT BE EN"),
    "PL": pays("Pologne", "pl", "EU", "de Pologne", UEFA(1, 2, 4), [("Ekstraklasa", "129558")], .75, "DE IT BE GR TR EN"),
    "HR": pays("Croatie", "hr", "EU", "de Croatie", UEFA(1, 1, 3), [("HNL", "129645")], .6, "IT AT DE BE CH TR"),
    "RS": pays("Serbie", "rs", "EU", "de Serbie", UEFA(1, 1, 3), [("SuperLiga", "132321")], .5, "BE IT NL GR AT TR DE"),
    "RO": pays("Roumanie", "ro", "EU", "de Roumanie", UEFA(0, 1, 2), [("SuperLiga", "7540024")], .6, "IT BE TR GR NL"),
    "BG": pays("Bulgarie", "bg", "EU", "de Bulgarie", UEFA(0, 1, 3), [("Parva Liga", "7500000"), ("Vtora Liga", "7500118")], .45, "BE AT CH GR RO PL PT DE"),
    "UA": pays("Ukraine", "ua", "EU", "d’Ukraine", UEFA(1, 1, 3), [("Premier-Liha", "5314301")], .7, "BE PL DE PT EN IT"),
    "HU": pays("Hongrie", "hu", "EU", "de Hongrie", UEFA(0, 1, 3), [("NB I", "7520391")], .7, "AT DE IT BE PL"),

    "BR": pays("Brésil", "br", "AM", "du Brésil", CONMEBOL(6, 12), [("Brasileirão", "102423"), ("Série B", "107191")], 1, "PT ES IT EN NL UA FR DE US"),
    "AR": pays("Argentine", "ar", "AM", "d’Argentine", CONMEBOL(6, 12), [("Liga Profesional", "102421"), ("Primera Nacional", "102422")], .6, "ES IT PT BR MX FR NL US"),
    "UY": pays("Uruguay", "uy", "AM", "d’Uruguay", CONMEBOL(2, 5), [("Primera División", "5512770")], .3, "AR BR ES PT IT MX NL"),
    "CL": pays("Chili", "cl", "AM", "du Chili", CONMEBOL(2, 5), [("Primera División", "5250792")], .45, "AR MX BR ES US PT"),
    "CO": pays("Colombie", "co", "AM", "de Colombie", CONMEBOL(2, 5), [("Primera A", "5260948")], .4, "AR BR MX PT US BE ES"),
    "PE": pays("Pérou", "pe", "AM", "du Pérou", CONMEBOL(2, 5), [("Liga 1", "5290551"), ("Liga 2", "5290553")], .3, "AR MX BR CL US CO"),
    "EC": pays("Équateur", "ec", "AM", "d’Équateur", CONMEBOL(2, 5), [("LigaPro", "80000566")], .35, "BR MX AR BE US EN"),
    "PY": pays("Paraguay", "py", "AM", "du Paraguay", CONMEBOL(2, 5), [("División de Honor", "79010950")], .3, "AR BR MX US PT"),

    "MX": pays("Mexique", "mx", "NO", "du Mexique", NORD(5), [("Liga MX", "135973")], 1.4, "NL ES PT US GR"),
    "US": pays("États-Unis", "us", "NO", "des États-Unis", NORD(5), [("Major League Soccer", "40")], 1.2, "DE NL BE EN DK AT SC"),

    "JP": pays("Japon", "jp", "AS", "du Japon", ASIE(3), [("J1 League", "102428")], .8, "BE DE SC NL AT PT"),
    "KR": pays("Corée du Sud", "kr", "AS", "de Corée", ASIE(3), [("K League 1", "136407")], .7, "JP DE AT DK BE SC"),
    "IR": pays("Iran", "ir", "AS", "d’Iran", ASIE(2), [("Persian Gulf League", "1018789")], .4, "SA GR TR NL BE"),
    "AU": pays("Australie", "au", "AS", "d’Australie", ASIE(2), [("A-League", "129985")], .7, "SC JP DE NL DK EN"),
    "TH": pays("Thaïlande", "th", "AS", "de Thaïlande", ASIE(2), [("Thai League", "5624920")], .35, "JP KR BE AU"),
    "MM": pays("Birmanie", "mm", "AS", "de Birmanie", ASIE(1), [("Ligue du Myanmar", "23090922 23090960")], .1, "TH KR JP"),

    "MA": pays("Maroc", "ma", "AF", "du Trône", AFRIQUE(2), [("Botola", "12019395")], .3, "FR BE EG SA TN PT"),
    "DZ": pays("Algérie", "dz", "AF", "d’Algérie", AFRIQUE(2), [("Ligue 1 algérienne", "12015290")], .3, "FR TN SA BE CH"),
    "TN": pays("Tunisie", "tn", "AF", "de Tunisie", AFRIQUE(2), [("Ligue 1 tunisienne", "12019164")], .3, "FR EG CH BE SA"),
    "EG": pays("Égypte", "eg", "AF", "d’Égypte", AFRIQUE(2), [("Premier League égyptienne", "12015393")], .5, "CH BE TR SA PT GR"),
    "SN": pays("Sénégal", "sn", "AF", "du Sénégal", AFRIQUE(1), [("Ligue 1 sénégalaise", "13191657")], .1, "FR BE NO MA SE CH AT"),
    "CI": pays("Côte d'Ivoire", "ci", "AF", "de Côte d’Ivoire", AFRIQUE(1), [("Ligue 1 ivoirienne", "13109926")], .1, "BE FR SE CH TN ZA"),
    "CM": pays("Cameroun", "cm", "AF", "du Cameroun", AFRIQUE(1), [("Elite One", "13172336")], .1, "FR BE AT MA CZ"),
    "ML": pays("Mali", "ml", "AF", "du Mali", AFRIQUE(1), [("Ligue 1 malienne", "13162593")], .1, "AT FR BE TN MA"),
    "CD": pays("République démocratique du Congo", "cd", "AF", "de RD Congo", AFRIQUE(1), [("Linafoot", "2000278441 2000278442")], .12, "BE FR MA TN ZA"),
    "NG": pays("Nigeria", "ng", "AF", "du Nigeria", AFRIQUE(1), [("NPFL", "12016011")], .1, "SE NO DK BE CZ UA EG"),
    "GH": pays("Ghana", "gh", "AF", "du Ghana", AFRIQUE(1), [("Premier League ghanéenne", "13109924")], .1, "DK SE BE PT RS ZA"),
    "ZA": pays("Afrique du Sud", "za", "AF", "d’Afrique du Sud", AFRIQUE(2), [("Premiership", "131234")], .4, "BE PT SE EG SA"),
}
# Les divisions trop peuplées gardent leurs clubs les plus connus.
PLUS = {"AR2": 20, "EG1": 18}

# Une nationalité : code FIFA, pays où l'on joue enfant (le sien s'il a un championnat), `centres` : où sont les grands
# centres de formation qui l'accueillent, `exil` : où l'on naît quand la famille est partie.
def nation(fifa, centres="", exil=None, debut=None, **ailleurs):
    return dict(fifa=fifa, centres=centres.split(), exil=exil, debut=debut, **ailleurs)


NATIONS = {
    "FR": nation("FRA", "FR"), "EN": nation("ENG", "EN"), "ES": nation("ESP", "ES"), "IT": nation("ITA", "IT"),
    "DE": nation("GER", "DE"), "PT": nation("POR", "PT", "FR"), "NL": nation("NED", "NL"), "BE": nation("BEL", "BE"),
    "TR": nation("TUR", "TR DE", "DE"), "SA": nation("KSA", "SA"),
    "SE": nation("SWE", "NL DE EN"), "NO": nation("NOR", "DE NL EN"), "DK": nation("DEN", "DE NL DK"),
    "CH": nation("SUI", "DE CH IT"), "AT": nation("AUT", "DE AT"), "SC": nation("SCO", "SC EN"),
    "GR": nation("GRE", "GR IT", "DE"), "CZ": nation("CZE", "DE IT"), "PL": nation("POL", "DE IT", "DE"),
    "HR": nation("CRO", "HR DE IT", "DE"), "RS": nation("SRB", "RS DE IT", "CH"), "RO": nation("ROU", "IT ES", "ES"),
    "BG": nation("BUL", "IT DE", "ES"), "UA": nation("UKR", "UA DE", "PL"), "HU": nation("HUN", "DE IT", "AT"),
    "WL": nation("WAL", "EN", debut="EN", nom="Pays de Galles", drapeau="gb-wls", continent="EU"),
    "IE": nation("IRL", "EN SC", debut="SC", nom="Irlande", drapeau="ie", continent="EU"),
    "IS": nation("ISL", "NL DK", debut="NO", nom="Islande", drapeau="is", continent="EU"),
    "FI": nation("FIN", "NL DE", debut="SE", nom="Finlande", drapeau="fi", continent="EU"),
    "SK": nation("SVK", "DE IT", debut="CZ", nom="Slovaquie", drapeau="sk", continent="EU"),
    "SI": nation("SVN", "IT AT", debut="HR", nom="Slovénie", drapeau="si", continent="EU"),
    "BA": nation("BIH", "IT DE", "SE", debut="HR", nom="Bosnie-Herzégovine", drapeau="ba", continent="EU"),
    "AL": nation("ALB", "IT DE", "CH", debut="GR", nom="Albanie", drapeau="al", continent="EU"),

    "BR": nation("BRA", "BR", "PT"), "AR": nation("ARG", "AR", "ES"), "UY": nation("URU", "UY AR", "ES"),
    "CL": nation("CHI", "CL AR"), "CO": nation("COL", "CO AR", "ES"), "PE": nation("PER", "PE AR", "ES"),
    "EC": nation("ECU", "EC", "ES"), "PY": nation("PAR", "PY AR", "AR"),
    "VE": nation("VEN", "CO", "ES", debut="CO", nom="Venezuela", drapeau="ve", continent="AM"),
    "MX": nation("MEX", "MX", "US"), "US": nation("USA", "US"),
    "CA": nation("CAN", "US", "EN", debut="US", nom="Canada", drapeau="ca", continent="NO"),
    "JM": nation("JAM", "EN", "EN", debut="US", nom="Jamaïque", drapeau="jm", continent="NO"),
    "SR": nation("SUR", "NL", "NL", debut="NL", nom="Suriname", drapeau="sr", continent="NO"),

    "JP": nation("JPN", "JP"), "KR": nation("KOR", "KR"), "IR": nation("IRN", "IR", "SE"), "AU": nation("AUS", "AU"),
    "TH": nation("THA", "TH"), "MM": nation("MYA", "", "TH"),
    "NZ": nation("NZL", "AU", debut="AU", nom="Nouvelle-Zélande", drapeau="nz", continent="OC"),

    "MA": nation("MAR", "FR ES BE", "FR"), "DZ": nation("ALG", "FR", "FR"), "TN": nation("TUN", "FR", "FR"),
    "EG": nation("EGY", "EG", "IT"), "SN": nation("SEN", "FR", "FR"), "CI": nation("CIV", "FR BE", "FR"),
    "CM": nation("CMR", "FR", "FR"), "ML": nation("MLI", "FR AT", "FR"), "CD": nation("COD", "BE FR", "BE"),
    "NG": nation("NGA", "EN", "EN"), "GH": nation("GHA", "DK EN", "EN"), "ZA": nation("RSA", "ZA"),
    "GN": nation("GUI", "FR", "FR", debut="SN", nom="Guinée", drapeau="gn", continent="AF"),
    "CV": nation("CPV", "PT", "PT", debut="SN", nom="Îles du Cap-Vert", drapeau="cv", continent="AF", montre="Cap-Vert"),
    "AO": nation("ANG", "PT", "PT", debut="ZA", nom="Angola", drapeau="ao", continent="AF"),
}
# Les prénoms et les noms là où les CSV n'en donnent pas assez.
NOMS = {
    "MM": ("Aung Kyaw Zaw Min Thet Hein Naing Sithu Htet Wai Lwin Nay Phyo Thiha Zin Myo Than Yan Khin Soe",
           "Thu Tun Win Aung Naing Lin Hein Soe Myint Kyaw Moe Maung Htike Oo Htwe Zaw Paing Khant Bo Shein Latt Hlaing"),
    "TH": ("Chanathip Teerasil Supachai Suphanat Ekanit Sarach Theerathon Kritsada Pansa Weerathep Anan Worachit Nattapong Somchai Kawin",
           "Songkrasin Dangda Mueanta Panya Yooyen Bunmathan Kaman Hemviboon Puangchan Prasert Wongsa Srisai Chaiyo Saelee Thongdee Boonsuk"),
}
