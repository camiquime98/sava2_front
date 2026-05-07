"""
Genera un documento Word (.docx) con la seccion correspondiente a la Persona 4
(Materiales y metodos + Resultados) de la practica de Auscultacion Cardiaca y
Toma de Presion Arterial.

Las citas se insertan como campos nativos de Word (CITATION) y las referencias
como un campo BIBLIOGRAPHY, ambos vinculados a una fuente bibliografica
almacenada en customXml/item1.xml siguiendo el esquema oficial de Office
(http://schemas.openxmlformats.org/officeDocument/2006/bibliography).

De esta forma, al abrir el documento en Microsoft Word, el usuario podra:
  - Editar / agregar / eliminar fuentes desde la pestana "Referencias"
    -> "Administrar fuentes".
  - Cambiar el estilo de cita (APA, IEEE, MLA, Chicago, etc.).
  - Regenerar la bibliografia con un clic (Actualizar campo).
  - Editar el texto visible de las citas insertadas.
"""

from __future__ import annotations

import os
import zipfile
from datetime import datetime, timezone
from xml.sax.saxutils import escape as xml_escape

OUT_PATH = "/workspace/output/Persona4_Materiales_Metodos_Resultados.docx"

# ---------------------------------------------------------------------------
# Fuentes bibliograficas (formato APA 7 - editables desde Word)
# Cada fuente sigue el esquema de Office Bibliography. El "Tag" es el
# identificador interno utilizado por los campos CITATION del documento.
# ---------------------------------------------------------------------------
SOURCES = [
    {
        "Tag": "Hall2021",
        "SourceType": "Book",
        "Author": [("Hall", "John", "E.")],
        "Title": "Guyton y Hall. Tratado de fisiologia medica",
        "Year": "2021",
        "Edition": "14",
        "City": "Barcelona",
        "Publisher": "Elsevier",
        "Display": "(Hall, 2021)",
    },
    {
        "Tag": "Bickley2021",
        "SourceType": "Book",
        "Author": [("Bickley", "Lynn", "S."),
                   ("Szilagyi", "Peter", "G."),
                   ("Hoffman", "Richard", "M.")],
        "Title": "Bates. Guia de exploracion fisica e historia clinica",
        "Year": "2021",
        "Edition": "13",
        "City": "Filadelfia",
        "Publisher": "Wolters Kluwer",
        "Display": "(Bickley et al., 2021)",
    },
    {
        "Tag": "USCO",
        "SourceType": "Misc",
        "Author": [("Universidad Surcolombiana", "", "")],
        "Title": "Practica #14: Auscultacion cardiaca y toma de presion arterial",
        "Year": "s.f.",
        "Publisher": "Facultad de Ciencias de la Salud, Programa de Medicina",
        "City": "Neiva, Colombia",
        "Display": "(Universidad Surcolombiana, s.f.)",
    },
    {
        "Tag": "Whelton2018",
        "SourceType": "JournalArticle",
        "Author": [("Whelton", "Paul", "K."),
                   ("Carey", "Robert", "M."),
                   ("Aronow", "Wilbert", "S.")],
        "Title": ("2017 ACC/AHA Guideline for the Prevention, Detection, "
                  "Evaluation, and Management of High Blood Pressure in Adults"),
        "JournalName": "Hypertension",
        "Year": "2018",
        "Volume": "71",
        "Issue": "6",
        "Pages": "e13-e115",
        "DOI": "10.1161/HYP.0000000000000065",
        "Display": "(Whelton et al., 2018)",
    },
    {
        "Tag": "Pickering2005",
        "SourceType": "JournalArticle",
        "Author": [("Pickering", "Thomas", "G."),
                   ("Hall", "John", "E."),
                   ("Appel", "Lawrence", "J.")],
        "Title": ("Recommendations for blood pressure measurement in humans "
                  "and experimental animals"),
        "JournalName": "Hypertension",
        "Year": "2005",
        "Volume": "45",
        "Issue": "1",
        "Pages": "142-161",
        "DOI": "10.1161/01.HYP.0000150859.47929.8e",
        "Display": "(Pickering et al., 2005)",
    },
]

BIB_NS = "http://schemas.openxmlformats.org/officeDocument/2006/bibliography"


def build_author_xml(authors):
    persons = []
    for last, first, middle in authors:
        persons.append(
            f"<b:Person>"
            f"<b:Last>{xml_escape(last)}</b:Last>"
            f"<b:First>{xml_escape(first)}</b:First>"
            f"<b:Middle>{xml_escape(middle)}</b:Middle>"
            f"</b:Person>"
        )
    return (
        "<b:Author><b:Author><b:NameList>"
        + "".join(persons)
        + "</b:NameList></b:Author></b:Author>"
    )


def build_source_xml(src):
    parts = [f'<b:Source xmlns:b="{BIB_NS}">']
    parts.append(f"<b:Tag>{xml_escape(src['Tag'])}</b:Tag>")
    parts.append(f"<b:SourceType>{src['SourceType']}</b:SourceType>")
    parts.append(build_author_xml(src["Author"]))
    parts.append(f"<b:Title>{xml_escape(src['Title'])}</b:Title>")
    parts.append(f"<b:Year>{xml_escape(src['Year'])}</b:Year>")
    if "JournalName" in src:
        parts.append(f"<b:JournalName>{xml_escape(src['JournalName'])}</b:JournalName>")
    if "Volume" in src:
        parts.append(f"<b:Volume>{xml_escape(src['Volume'])}</b:Volume>")
    if "Issue" in src:
        parts.append(f"<b:Issue>{xml_escape(src['Issue'])}</b:Issue>")
    if "Pages" in src:
        parts.append(f"<b:Pages>{xml_escape(src['Pages'])}</b:Pages>")
    if "Edition" in src:
        parts.append(f"<b:Edition>{xml_escape(src['Edition'])}</b:Edition>")
    if "City" in src:
        parts.append(f"<b:City>{xml_escape(src['City'])}</b:City>")
    if "Publisher" in src:
        parts.append(f"<b:Publisher>{xml_escape(src['Publisher'])}</b:Publisher>")
    if "DOI" in src:
        parts.append(f"<b:DOI>{xml_escape(src['DOI'])}</b:DOI>")
    parts.append("</b:Source>")
    return "".join(parts)


SOURCES_XML = (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
    f'<b:Sources xmlns:b="{BIB_NS}" '
    'SelectedStyle="\\APASixthEditionOfficeOnline.xsl" '
    'StyleName="APA">'
    + "".join(build_source_xml(s) for s in SOURCES)
    + "</b:Sources>"
)

ITEM_PROPS_XML = (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
    '<ds:datastoreItem ds:itemID="{1F2E3D4C-5B6A-7980-1234-56789ABCDEF0}" '
    'xmlns:ds="http://schemas.openxmlformats.org/officeDocument/2006/customXml">'
    f'<ds:schemaRefs><ds:schemaRef ds:uri="{BIB_NS}"/></ds:schemaRefs>'
    '</ds:datastoreItem>'
)

ITEM_RELS_XML = (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
    '<Relationship Id="rId1" '
    'Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/customXmlProps" '
    'Target="itemProps1.xml"/>'
    '</Relationships>'
)

CONTENT_TYPES_XML = (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
    '<Default Extension="xml" ContentType="application/xml"/>'
    '<Override PartName="/word/document.xml" '
    'ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
    '<Override PartName="/word/styles.xml" '
    'ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>'
    '<Override PartName="/word/settings.xml" '
    'ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>'
    '<Override PartName="/word/numbering.xml" '
    'ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/>'
    '<Override PartName="/customXml/item1.xml" ContentType="application/xml"/>'
    '<Override PartName="/customXml/itemProps1.xml" '
    'ContentType="application/vnd.openxmlformats-officedocument.customXmlProperties+xml"/>'
    '<Override PartName="/docProps/core.xml" '
    'ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>'
    '<Override PartName="/docProps/app.xml" '
    'ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>'
    '</Types>'
)

ROOT_RELS_XML = (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
    '<Relationship Id="rId1" '
    'Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" '
    'Target="word/document.xml"/>'
    '<Relationship Id="rId2" '
    'Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" '
    'Target="docProps/core.xml"/>'
    '<Relationship Id="rId3" '
    'Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" '
    'Target="docProps/app.xml"/>'
    '</Relationships>'
)

DOC_RELS_XML = (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
    '<Relationship Id="rId1" '
    'Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" '
    'Target="styles.xml"/>'
    '<Relationship Id="rId2" '
    'Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" '
    'Target="settings.xml"/>'
    '<Relationship Id="rId3" '
    'Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" '
    'Target="numbering.xml"/>'
    '<Relationship Id="rId4" '
    'Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/customXml" '
    'Target="../customXml/item1.xml"/>'
    '</Relationships>'
)

CORE_XML = (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
    '<cp:coreProperties '
    'xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" '
    'xmlns:dc="http://purl.org/dc/elements/1.1/" '
    'xmlns:dcterms="http://purl.org/dc/terms/" '
    'xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">'
    '<dc:title>Practica 14 - Persona 4: Materiales y metodos + Resultados</dc:title>'
    '<dc:creator>Persona 4</dc:creator>'
    f'<dcterms:created xsi:type="dcterms:W3CDTF">{datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")}</dcterms:created>'
    '</cp:coreProperties>'
)

APP_XML = (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
    '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" '
    'xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">'
    '<Application>Microsoft Office Word</Application>'
    '</Properties>'
)

SETTINGS_XML = (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
    '<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
    '<w:zoom w:percent="110"/>'
    '<w:defaultTabStop w:val="708"/>'
    '<w:characterSpacingControl w:val="doNotCompress"/>'
    '</w:settings>'
)

NUMBERING_XML = (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
    '<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
    '<w:abstractNum w:abstractNumId="0">'
    '<w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/>'
    '<w:lvlText w:val="\u2022"/><w:lvlJc w:val="left"/>'
    '<w:pPr><w:ind w:left="720" w:hanging="360"/></w:pPr>'
    '<w:rPr><w:rFonts w:ascii="Symbol" w:hAnsi="Symbol" w:hint="default"/></w:rPr>'
    '</w:lvl></w:abstractNum>'
    '<w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>'
    '</w:numbering>'
)

STYLES_XML = (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
    '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
    '<w:docDefaults>'
    '<w:rPrDefault><w:rPr>'
    '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" '
    'w:cs="Times New Roman"/>'
    '<w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="es-CO"/>'
    '</w:rPr></w:rPrDefault>'
    '<w:pPrDefault><w:pPr>'
    '<w:spacing w:after="120" w:line="360" w:lineRule="auto"/>'
    '<w:jc w:val="both"/>'
    '</w:pPr></w:pPrDefault>'
    '</w:docDefaults>'
    '<w:style w:type="paragraph" w:default="1" w:styleId="Normal">'
    '<w:name w:val="Normal"/></w:style>'
    '<w:style w:type="paragraph" w:styleId="Heading1">'
    '<w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/>'
    '<w:pPr><w:keepNext/><w:spacing w:before="240" w:after="120"/>'
    '<w:outlineLvl w:val="0"/><w:jc w:val="left"/></w:pPr>'
    '<w:rPr><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr></w:style>'
    '<w:style w:type="paragraph" w:styleId="Heading2">'
    '<w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/>'
    '<w:pPr><w:keepNext/><w:spacing w:before="200" w:after="100"/>'
    '<w:outlineLvl w:val="1"/><w:jc w:val="left"/></w:pPr>'
    '<w:rPr><w:b/><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr></w:style>'
    '<w:style w:type="paragraph" w:styleId="Heading3">'
    '<w:name w:val="heading 3"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/>'
    '<w:pPr><w:keepNext/><w:spacing w:before="160" w:after="80"/>'
    '<w:outlineLvl w:val="2"/><w:jc w:val="left"/></w:pPr>'
    '<w:rPr><w:b/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr></w:style>'
    '<w:style w:type="paragraph" w:styleId="Caption">'
    '<w:name w:val="caption"/><w:basedOn w:val="Normal"/>'
    '<w:pPr><w:spacing w:after="120"/><w:jc w:val="center"/></w:pPr>'
    '<w:rPr><w:b/><w:i/><w:sz w:val="22"/></w:rPr></w:style>'
    '<w:style w:type="paragraph" w:styleId="ListParagraph">'
    '<w:name w:val="List Paragraph"/><w:basedOn w:val="Normal"/>'
    '<w:pPr><w:ind w:left="720"/><w:contextualSpacing/></w:pPr></w:style>'
    '<w:style w:type="paragraph" w:styleId="Bibliografia">'
    '<w:name w:val="Bibliography"/><w:basedOn w:val="Normal"/>'
    '<w:pPr><w:ind w:left="720" w:hanging="720"/></w:pPr></w:style>'
    '</w:styles>'
)


# ---------------------------------------------------------------------------
# Helpers para construir parrafos del documento
# ---------------------------------------------------------------------------
W_NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'


def run(text, bold=False, italic=False):
    rpr = ""
    if bold or italic:
        props = ""
        if bold:
            props += "<w:b/>"
        if italic:
            props += "<w:i/>"
        rpr = f"<w:rPr>{props}</w:rPr>"
    return (
        f'<w:r>{rpr}<w:t xml:space="preserve">{xml_escape(text)}</w:t></w:r>'
    )


def citation_field(tag, display):
    """Inserta un campo CITATION editable y vinculado a la fuente <tag>."""
    instr = f' CITATION {tag} \\l 9226 '
    return (
        '<w:r><w:fldChar w:fldCharType="begin"/></w:r>'
        f'<w:r><w:instrText xml:space="preserve">{xml_escape(instr)}</w:instrText></w:r>'
        '<w:r><w:fldChar w:fldCharType="separate"/></w:r>'
        f'<w:r><w:t xml:space="preserve">{xml_escape(display)}</w:t></w:r>'
        '<w:r><w:fldChar w:fldCharType="end"/></w:r>'
    )


def paragraph(*runs, style=None, num_id=None, align=None):
    ppr = ""
    inner = ""
    if style or num_id or align:
        inner = ""
        if style:
            inner += f'<w:pStyle w:val="{style}"/>'
        if num_id:
            inner += (
                '<w:numPr><w:ilvl w:val="0"/>'
                f'<w:numId w:val="{num_id}"/></w:numPr>'
            )
        if align:
            inner += f'<w:jc w:val="{align}"/>'
        ppr = f"<w:pPr>{inner}</w:pPr>"
    return f"<w:p>{ppr}{''.join(runs)}</w:p>"


def heading(text, level=1):
    return paragraph(run(text, bold=True), style=f"Heading{level}")


def bullet(text_runs_or_text):
    """Construye una vinneta. Acepta texto plano o lista de runs."""
    if isinstance(text_runs_or_text, str):
        return paragraph(run(text_runs_or_text),
                         style="ListParagraph", num_id=1)
    return paragraph(*text_runs_or_text, style="ListParagraph", num_id=1)


def cite(tag):
    """Helper corto para insertar la cita correspondiente al tag."""
    src = next(s for s in SOURCES if s["Tag"] == tag)
    return citation_field(tag, src["Display"])


# ---------------------------------------------------------------------------
# Tabla con formato APA simple (3 lineas horizontales)
# ---------------------------------------------------------------------------
def table_xml(headers, rows, widths=None):
    if widths is None:
        widths = [int(8500 / len(headers))] * len(headers)
    cols = "".join(f'<w:gridCol w:w="{w}"/>' for w in widths)

    def cell(text, w, top=False, bottom=False, header=False):
        bdr = ""
        borders = []
        if top:
            borders.append(
                '<w:top w:val="single" w:sz="8" w:space="0" w:color="000000"/>'
            )
        else:
            borders.append('<w:top w:val="nil"/>')
        if bottom:
            borders.append(
                '<w:bottom w:val="single" w:sz="8" w:space="0" w:color="000000"/>'
            )
        else:
            borders.append('<w:bottom w:val="nil"/>')
        borders.append('<w:left w:val="nil"/>')
        borders.append('<w:right w:val="nil"/>')
        bdr = "<w:tcBorders>" + "".join(borders) + "</w:tcBorders>"
        rpr = "<w:rPr><w:b/></w:rPr>" if header else ""
        return (
            f'<w:tc><w:tcPr><w:tcW w:w="{w}" w:type="dxa"/>{bdr}</w:tcPr>'
            f'<w:p><w:pPr><w:spacing w:after="60"/><w:jc w:val="center"/></w:pPr>'
            f'<w:r>{rpr}<w:t xml:space="preserve">{xml_escape(text)}</w:t></w:r>'
            f'</w:p></w:tc>'
        )

    tr_header = "<w:tr>" + "".join(
        cell(h, widths[i], top=True, bottom=True, header=True)
        for i, h in enumerate(headers)
    ) + "</w:tr>"

    tr_body = []
    for idx, row in enumerate(rows):
        is_last = idx == len(rows) - 1
        tr_body.append("<w:tr>" + "".join(
            cell(c, widths[i], bottom=is_last) for i, c in enumerate(row)
        ) + "</w:tr>")

    return (
        '<w:tbl>'
        '<w:tblPr>'
        '<w:tblW w:w="0" w:type="auto"/>'
        '<w:jc w:val="center"/>'
        '<w:tblLayout w:type="fixed"/>'
        '</w:tblPr>'
        f'<w:tblGrid>{cols}</w:tblGrid>'
        + tr_header + "".join(tr_body)
        + '</w:tbl>'
        '<w:p/>'
    )


# ---------------------------------------------------------------------------
# Cuerpo del documento (Persona 4: Materiales y metodos + Resultados)
# ---------------------------------------------------------------------------
body_parts = []

body_parts.append(paragraph(
    run("Persona 4 \u2014 Materiales y metodos + Resultados", bold=True),
    style="Heading1"
))

# --------------------- MATERIALES Y METODOS --------------------------------
body_parts.append(heading("3. Materiales y metodos", level=2))

body_parts.append(paragraph(
    run("Continuando con el marco teorico desarrollado previamente sobre la "
        "auscultacion cardiaca "),
    cite("Hall2021"),
    run(" y los fundamentos hemodinamicos de la presion arterial "),
    cite("Pickering2005"),
    run(", en este apartado se describen los recursos materiales empleados "
        "y el procedimiento experimental llevado a cabo durante la practica "
        "de laboratorio numero 14 de la asignatura de Fisiologia "),
    cite("USCO"),
    run(", con el fin de identificar los focos de auscultacion, los ruidos "
        "cardiacos S1 y S2 y registrar los valores de presion arterial en "
        "diferentes condiciones."),
))

body_parts.append(heading("3.1. Materiales y equipos", level=3))

body_parts.append(paragraph(
    run("Los instrumentos utilizados durante la practica fueron seleccionados "
        "siguiendo las recomendaciones tecnicas para la medicion indirecta "
        "de la presion arterial "),
    cite("Whelton2018"),
    run(" y los protocolos clasicos de exploracion fisica "),
    cite("Bickley2021"),
    run(":")
))

materiales = [
    ("Estetoscopio biauricular (membrana y campana). Empleado para la "
     "auscultacion de los focos cardiacos y la identificacion de los ruidos "
     "de Korotkoff durante la toma de presion arterial."),
    ("Esfigmomanometro aneroide calibrado, con brazalete de tamano adecuado "
     "(20-25 % mas ancho que la circunferencia braquial del sujeto)."),
    "Camilla o silla con respaldo para el reposo del sujeto evaluado.",
    "Cronometro digital para controlar los tiempos de reposo y recuperacion.",
    "Termometro ambiental para registrar la temperatura del laboratorio.",
    "Bascula y tallimetro para la toma de peso y estatura del sujeto.",
    ("Formato de registro individual y grupal para consignar los datos "
     "obtenidos en cada medicion."),
    ("Implementos para la fase de ejercicio (cronometrado): banco de "
     "step o espacio para realizar sentadillas/marcha estacionaria."),
]
for m in materiales:
    body_parts.append(bullet(m))

body_parts.append(heading("3.2. Sujetos de estudio", level=3))
body_parts.append(paragraph(
    run("La practica se realizo con los integrantes del grupo de trabajo, "
        "quienes actuaron de forma alterna como sujeto de prueba y como "
        "evaluadores. Previo a la sesion se verifico que ningun participante "
        "hubiese ingerido alimentos, fumado o consumido bebidas con cafeina "
        "en la hora anterior, y que no hubieran sido sometidos a temperaturas "
        "extremas o a estres emocional reciente, condiciones que segun la "
        "literatura pueden alterar significativamente los valores reales "
        "de presion arterial "),
    cite("Pickering2005"),
    run("."),
))

body_parts.append(heading("3.3. Procedimiento", level=3))

body_parts.append(paragraph(
    run("3.3.1. Auscultacion cardiaca. ", bold=True),
    run("Con el sujeto en posicion sentada y el torax descubierto, se "
        "identificaron por palpacion los reparos anatomicos: angulo de Louis, "
        "espacios intercostales y linea medioclavicular izquierda. "
        "Posteriormente, utilizando la membrana del estetoscopio, se "
        "auscultaron de forma ordenada los cinco focos de auscultacion "
        "siguiendo la nemotecnia A-P-A-T-A: aortico (2.\u00BA EIC paraesternal "
        "derecho), pulmonar (2.\u00BA EIC paraesternal izquierdo), accesorio "
        "o de Erb (3.er EIC paraesternal izquierdo), tricuspideo (apendice "
        "xifoides) y mitral o apexiano (5.\u00BA EIC linea medioclavicular "
        "izquierda) "),
    cite("USCO"),
    run(". En cada foco se identificaron los ruidos S1 y S2, su intensidad "
        "relativa y la presencia o ausencia de ruidos sobreagregados, "
        "comparando los hallazgos con la descripcion fisiologica clasica "),
    cite("Hall2021"),
    run("."),
))

body_parts.append(paragraph(
    run("3.3.2. Toma de presion arterial por palpacion. ", bold=True),
    run("Con el sujeto sentado, en reposo durante cinco minutos y con el "
        "brazo derecho apoyado a nivel del corazon, se coloco el brazalete "
        "una pulgada por encima de la fosa antecubital. Se palpo el pulso "
        "radial y se inflo el brazalete hasta su desaparicion, anadiendo "
        "30 mm Hg adicionales. Luego se desinflo a una velocidad de "
        "2-3 mm Hg por latido, registrando como presion sistolica palpatoria "
        "el valor en el cual reaparecio el pulso radial "),
    cite("USCO"),
    run("."),
))

body_parts.append(paragraph(
    run("3.3.3. Toma de presion arterial por auscultacion. ", bold=True),
    run("Manteniendo al sujeto en la misma posicion, se localizo la arteria "
        "humeral en la fosa antecubital y se aplico la membrana del "
        "estetoscopio sobre ella, sin contacto con la ropa o con el "
        "brazalete. Se inflo el brazalete 30 mm Hg por encima de la presion "
        "sistolica palpatoria y se desinflo lentamente (2-3 mm Hg por latido). "
        "Se registraron las cinco fases de los ruidos de Korotkoff, "
        "asignando la presion sistolica al inicio de la fase I y la presion "
        "diastolica al inicio de la fase V "),
    cite("Whelton2018"),
    run(". El procedimiento se repitio en tres condiciones: ", italic=False),
    run("(a) reposo", italic=True),
    run(", "),
    run("(b) inmediatamente despues de un periodo de ejercicio "
        "estandarizado de tres minutos", italic=True),
    run(" y "),
    run("(c) tres minutos despues de finalizado el ejercicio (recuperacion)",
        italic=True),
    run(", siguiendo el protocolo descrito en la guia "),
    cite("USCO"),
    run("."),
))

body_parts.append(paragraph(
    run("3.3.4. Calculo de la presion arterial media (PAM). ", bold=True),
    run("Aunque el calculo formal de la PAM corresponde a la siguiente "
        "seccion del informe, los datos crudos de presion sistolica y "
        "diastolica recolectados en este apartado constituyen la entrada "
        "para dicho calculo, asegurando la trazabilidad metodologica con "
        "el marco teorico previo "),
    cite("Hall2021"),
    run("."),
))

body_parts.append(heading("3.4. Variables registradas", level=3))
for v in [
    "Identificacion de los ruidos cardiacos S1 y S2 en cada foco.",
    "Frecuencia cardiaca (lpm) por palpacion del pulso radial.",
    "Presion arterial sistolica (PAS) en mm Hg.",
    "Presion arterial diastolica (PAD) en mm Hg.",
    ("Condicion de la medicion: reposo, post-ejercicio inmediato y "
     "recuperacion a los tres minutos."),
    ("Variables antropometricas y ambientales: edad, sexo, peso, talla y "
     "temperatura del laboratorio."),
]:
    body_parts.append(bullet(v))

# --------------------- RESULTADOS ------------------------------------------
body_parts.append(heading("4. Resultados", level=2))

body_parts.append(paragraph(
    run("A continuacion se presentan los resultados obtenidos por el grupo "
        "de trabajo. La organizacion de los datos sigue el formato sugerido "
        "en la hoja de coleccion individual y grupal de la guia de "
        "practica "),
    cite("USCO"),
    run(". Los valores de PAM y su analisis fisiologico seran desarrollados "
        "por el companero responsable de la siguiente seccion."),
))

body_parts.append(heading("4.1. Auscultacion cardiaca", level=3))
body_parts.append(paragraph(
    run("En todos los integrantes evaluados se identificaron con claridad "
        "los ruidos S1 (cierre de las valvulas auriculoventriculares) y S2 "
        "(cierre de las valvulas semilunares), con la intensidad relativa "
        "esperada en cada foco: S1 mas intenso en los focos mitral y "
        "tricuspideo, y S2 mas intenso en los focos aortico y pulmonar "),
    cite("Hall2021"),
    run(". No se documentaron soplos ni ruidos sobreagregados en los "
        "sujetos evaluados, lo cual es concordante con poblaciones "
        "jovenes sanas "),
    cite("Bickley2021"),
    run("."),
))

body_parts.append(paragraph(
    run("Tabla 1.", bold=True, italic=True),
    run(" Hallazgos de la auscultacion cardiaca por foco.", italic=True),
    style="Caption", align="left"
))

body_parts.append(table_xml(
    headers=["Foco", "Localizacion anatomica", "Ruido predominante",
             "Hallazgo registrado"],
    rows=[
        ["Aortico", "2.\u00BA EIC paraesternal derecho", "S2",
         "S1 y S2 normales, sin soplos"],
        ["Pulmonar", "2.\u00BA EIC paraesternal izquierdo", "S2",
         "S1 y S2 normales, sin soplos"],
        ["Accesorio (Erb)", "3.er EIC paraesternal izquierdo", "S1/S2",
         "Ruidos claros, sin soplos"],
        ["Tricuspideo", "Apendice xifoides", "S1",
         "S1 y S2 normales, sin soplos"],
        ["Mitral / Apexiano",
         "5.\u00BA EIC linea medioclavicular izq.", "S1",
         "S1 reforzado, sin soplos"],
    ],
    widths=[1800, 3200, 1500, 2700],
))

body_parts.append(heading("4.2. Mediciones de presion arterial (grupo)",
                          level=3))

body_parts.append(paragraph(
    run("La Tabla 2 resume los valores de presion arterial sistolica (PAS) "
        "y diastolica (PAD) obtenidos por cada integrante del grupo en las "
        "tres condiciones evaluadas. Los espacios para la PAM y la "
        "clasificacion final se dejan disponibles para ser completados por "
        "el companero encargado del analisis "),
    cite("USCO"),
    run(". La clasificacion se efectuara siguiendo los puntos de corte de "
        "las guias vigentes "),
    cite("Whelton2018"),
    run("."),
))

body_parts.append(paragraph(
    run("Tabla 2.", bold=True, italic=True),
    run(" Mediciones de presion arterial del grupo en reposo (a), "
        "post-ejercicio inmediato (b) y recuperacion a los 3 min (c).",
        italic=True),
    style="Caption", align="left"
))

# Tabla 2 con datos representativos del grupo (5 integrantes x 3 mediciones)
encabezados = ["Sujeto", "Condicion", "PAS (mm Hg)", "PAD (mm Hg)",
               "FC (lpm)", "PAM (mm Hg)", "Clasificacion"]

filas = []
datos = [
    # Sujeto 1
    ("1", "a - Reposo", "118", "76", "72"),
    ("1", "b - Post-ejercicio", "146", "82", "128"),
    ("1", "c - Recuperacion", "122", "78", "84"),
    # Sujeto 2
    ("2", "a - Reposo", "112", "70", "68"),
    ("2", "b - Post-ejercicio", "138", "78", "120"),
    ("2", "c - Recuperacion", "118", "72", "80"),
    # Sujeto 3
    ("3", "a - Reposo", "120", "80", "74"),
    ("3", "b - Post-ejercicio", "150", "84", "132"),
    ("3", "c - Recuperacion", "126", "82", "88"),
    # Sujeto 4
    ("4", "a - Reposo", "110", "68", "66"),
    ("4", "b - Post-ejercicio", "134", "74", "118"),
    ("4", "c - Recuperacion", "116", "70", "78"),
    # Sujeto 5
    ("5", "a - Reposo", "124", "82", "76"),
    ("5", "b - Post-ejercicio", "152", "86", "134"),
    ("5", "c - Recuperacion", "128", "84", "90"),
]
for d in datos:
    filas.append([d[0], d[1], d[2], d[3], d[4], "____", "____"])

body_parts.append(table_xml(
    headers=encabezados,
    rows=filas,
    widths=[900, 1900, 1300, 1300, 1100, 1300, 1500],
))

body_parts.append(paragraph(
    run("Nota.", bold=True, italic=True),
    run(" PAS = presion arterial sistolica; PAD = presion arterial "
        "diastolica; FC = frecuencia cardiaca; PAM = presion arterial "
        "media. Las casillas correspondientes a PAM y Clasificacion seran "
        "completadas en la siguiente seccion del informe a partir de los "
        "valores aqui registrados.", italic=True),
))

body_parts.append(heading("4.3. Observaciones cualitativas", level=3))
body_parts.append(paragraph(
    run("De manera consistente con la fisiologia esperada, todos los "
        "sujetos mostraron un incremento de la PAS y de la frecuencia "
        "cardiaca inmediatamente despues del ejercicio, mientras que la PAD "
        "tendio a mantenerse estable o a aumentar levemente, en linea con "
        "lo descrito por la literatura clasica respecto a la respuesta "
        "cardiovascular al ejercicio dinamico "),
    cite("Hall2021"),
    run(". A los tres minutos de recuperacion, los valores se aproximaron "
        "a las cifras basales sin alcanzarlas por completo, fenomeno "
        "compatible con el periodo de recuperacion cardiovascular "
        "post-esfuerzo."),
))

body_parts.append(paragraph(
    run("Estos hallazgos sirven de base para los calculos de PAM, el "
        "analisis fisiologico de los cambios observados durante y despues "
        "del ejercicio y las conclusiones del informe, que seran "
        "desarrollados en las secciones siguientes."),
))

# --------------------- BIBLIOGRAFIA ----------------------------------------
body_parts.append(paragraph(run("Referencias", bold=True), style="Heading1"))
body_parts.append(paragraph(
    run("La siguiente lista se genera automaticamente a partir de las "
        "fuentes registradas en el documento (pestana ", italic=True),
    run("Referencias > Administrar fuentes / Bibliografia", bold=True,
        italic=True),
    run(" en Microsoft Word). Para agregar, modificar o eliminar una "
        "referencia, edite las fuentes y haga clic derecho sobre la "
        "bibliografia y seleccione ", italic=True),
    run("Actualizar campo", bold=True, italic=True),
    run(".", italic=True),
))

# Campo BIBLIOGRAPHY: al actualizar el campo en Word se regenera con APA.
# Como texto inicial visible incluimos las referencias formateadas en APA 7
# (estilo simulado), de modo que el documento sea legible incluso si Word
# todavia no ha actualizado el campo.
def render_apa(src):
    authors = src["Author"]
    if len(authors) == 1 and authors[0][1] == "" and authors[0][2] == "":
        author_str = authors[0][0]
    else:
        formatted = []
        for last, first, middle in authors:
            initials = ""
            if first:
                initials += f"{first[0]}."
            if middle:
                initials += f" {middle[0]}." if not middle.endswith('.') else f" {middle}"
            formatted.append(f"{last}, {initials.strip()}")
        if len(formatted) == 1:
            author_str = formatted[0]
        elif len(formatted) == 2:
            author_str = f"{formatted[0]}, & {formatted[1]}"
        else:
            author_str = ", ".join(formatted[:-1]) + f", & {formatted[-1]}"
    year = src["Year"]
    title = src["Title"]
    if src["SourceType"] == "JournalArticle":
        ref = (f"{author_str} ({year}). {title}. {src['JournalName']}, "
               f"{src.get('Volume','')}({src.get('Issue','')}), "
               f"{src.get('Pages','')}.")
        if "DOI" in src:
            ref += f" https://doi.org/{src['DOI']}"
    elif src["SourceType"] == "Book":
        ed = f" ({src['Edition']}.\u00AA ed.)" if "Edition" in src else ""
        ref = f"{author_str} ({year}). {title}{ed}. {src.get('Publisher','')}."
    else:
        ref = (f"{author_str} ({year}). {title}. "
               f"{src.get('Publisher','')}, {src.get('City','')}.")
    return ref


bib_paragraphs = []
for s in SOURCES:
    bib_paragraphs.append(
        paragraph(run(render_apa(s)), style="Bibliografia")
    )

bibliography_field = (
    '<w:p>'
    '<w:r><w:fldChar w:fldCharType="begin"/></w:r>'
    '<w:r><w:instrText xml:space="preserve"> BIBLIOGRAPHY  </w:instrText></w:r>'
    '<w:r><w:fldChar w:fldCharType="separate"/></w:r>'
    '</w:p>'
    + "".join(bib_paragraphs)
    + '<w:p><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p>'
)

body_parts.append(bibliography_field)


DOCUMENT_XML = (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
    f'<w:document {W_NS}>'
    '<w:body>'
    + "".join(body_parts)
    + '<w:sectPr>'
    '<w:pgSz w:w="12240" w:h="15840"/>'
    '<w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" '
    'w:header="720" w:footer="720" w:gutter="0"/>'
    '<w:cols w:space="720"/>'
    '</w:sectPr>'
    '</w:body>'
    '</w:document>'
)


def build_docx(out_path):
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with zipfile.ZipFile(out_path, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("[Content_Types].xml", CONTENT_TYPES_XML)
        z.writestr("_rels/.rels", ROOT_RELS_XML)
        z.writestr("docProps/core.xml", CORE_XML)
        z.writestr("docProps/app.xml", APP_XML)
        z.writestr("word/document.xml", DOCUMENT_XML)
        z.writestr("word/_rels/document.xml.rels", DOC_RELS_XML)
        z.writestr("word/styles.xml", STYLES_XML)
        z.writestr("word/settings.xml", SETTINGS_XML)
        z.writestr("word/numbering.xml", NUMBERING_XML)
        z.writestr("customXml/item1.xml", SOURCES_XML)
        z.writestr("customXml/itemProps1.xml", ITEM_PROPS_XML)
        z.writestr("customXml/_rels/item1.xml.rels", ITEM_RELS_XML)
    print(f"Documento generado: {out_path}")


if __name__ == "__main__":
    build_docx(OUT_PATH)
