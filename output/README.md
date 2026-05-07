# Persona 4 — Materiales y métodos + Resultados

Archivo generado: `Persona4_Materiales_Metodos_Resultados.docx`

Contiene la sección de la **Persona 4** del informe de la Práctica #14
(Auscultación cardíaca y toma de presión arterial) de la asignatura de
Fisiología, Universidad Surcolombiana, redactada con continuidad respecto a
las secciones previas (Portada, Introducción, Objetivos y Marco teórico).

## Citas y referencias editables

El documento usa el sistema **nativo de bibliografía de Microsoft Word**:

- Las citas en el texto están insertadas como campos `CITATION` (no como
  texto plano). Cada cita está vinculada a una fuente registrada en el
  documento.
- Las fuentes se almacenan en `customXml/item1.xml` con el esquema oficial de
  Office, por lo que se pueden gestionar desde la pestaña
  **Referencias → Administrar fuentes** de Word.
- La lista de referencias se genera con un campo `BIBLIOGRAPHY` y por defecto
  está formateada en estilo **APA**.

### Cómo agregar / editar una referencia desde Word

1. Abrir el archivo `.docx` en Microsoft Word.
2. Ir a la pestaña **Referencias**.
3. Clic en **Administrar fuentes** → editar/crear/eliminar fuentes según se
   necesite (en la *Lista actual* aparecen las 5 ya cargadas).
4. Para insertar una nueva cita en el texto: colocar el cursor donde se
   desee y elegir **Insertar cita → \[fuente\]**.
5. Para regenerar la lista de referencias: hacer clic derecho sobre la
   bibliografía → **Actualizar campo** (o seleccionarla y presionar **F9**).
6. El estilo se cambia desde **Referencias → Estilo** (APA, IEEE, Chicago,
   MLA, etc.).

### Fuentes precargadas

| Tag             | Referencia (APA)                                                      |
| --------------- | --------------------------------------------------------------------- |
| `Hall2021`      | Hall, J. E. (2021). *Guyton y Hall. Tratado de fisiología médica*.    |
| `Bickley2021`   | Bickley, L. S., Szilagyi, P. G., & Hoffman, R. M. (2021). *Bates*.    |
| `USCO`          | Universidad Surcolombiana (s. f.). *Práctica #14*.                    |
| `Whelton2018`   | Whelton, P. K., et al. (2018). *Hypertension*, 71(6), e13–e115.       |
| `Pickering2005` | Pickering, T. G., et al. (2005). *Hypertension*, 45(1), 142–161.      |

## Regenerar el documento

```bash
python3 scripts/generar_persona4.py
```

El archivo se regenera en `output/Persona4_Materiales_Metodos_Resultados.docx`.
