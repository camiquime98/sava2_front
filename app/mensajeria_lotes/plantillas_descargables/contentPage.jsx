'use client'

import { useContext, useEffect, useMemo, useState } from 'react'
import PropTypes from 'prop-types'
import { saveAs } from 'file-saver'
import { Button } from 'primereact/button'
import AppContext from '@/context/appContext'
import SaveRoute from '@/components/protectedRoute/saveRoute'
import PreviewPlantilla from '@/app/mensajeria_lotes/plantillas/components/PreviewPlantilla'
import { PLANTILLAS_PREDEFINIDAS } from '@/app/mensajeria_lotes/plantillas/utils/plantillasData'
import styles from './plantillasDescargables.module.css'

const DESCRIPCIONES = {
    basica: 'Correo simple con saludo, mensaje principal y cierre con datos de empresa.',
    promocional: 'Diseño con gradiente, oferta destacada y botón de llamada a la acción.',
    newsletter: 'Cabecera corporativa, artículos y pie con enlaces legales.',
    notificacion: 'Aviso de sistema con icono, detalles en tabla y botón de acción.'
}

const slugify = (text) =>
    text
        .toLowerCase()
        .normalize('NFD')
        .replace(/\p{M}/gu, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')

const PlantillasDescargablesPage = ({
    infoPage = {
        title: 'Plantillas descargables',
        route: '/mensajeria_lotes/plantillas_descargables',
        role: 'Mensajería Masiva'
    }
}) => {
    const keys = useMemo(() => Object.keys(PLANTILLAS_PREDEFINIDAS), [])
    const [selectedKey, setSelectedKey] = useState(keys[0] ?? 'basica')

    const { appState, showNavbar, changeTitle, changeUserInfo, showLoader } = useContext(AppContext.Context)
    const { userInfo } = appState

    const plantillaActual = PLANTILLAS_PREDEFINIDAS[selectedKey]

    useEffect(() => {
        window.innerWidth <= 1380 ? showNavbar(false) : showNavbar(true)
        changeTitle(infoPage.title)
        SaveRoute({
            routeInfo: infoPage.route,
            title: infoPage.title,
            role: infoPage.role
        })
        changeUserInfo({
            ...userInfo,
            role: infoPage.role
        })
        showLoader(false)
    }, [])

    const handleDescargar = () => {
        if (!plantillaActual?.contenido) return
        const nombreArchivo = `plantilla-${slugify(plantillaActual.nombre)}.html`
        const blob = new Blob(
            [
                '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>',
                plantillaActual.nombre,
                '</title></head><body>',
                plantillaActual.contenido,
                '</body></html>'
            ],
            { type: 'text/html;charset=utf-8' }
        )
        saveAs(blob, nombreArchivo)
    }

    return (
        <div className={styles.wrap}>
            <div className={styles.intro}>
                <p>
                    Elige una plantilla HTML para mensajes masivos. La vista previa usa datos de ejemplo;
                    el archivo descargado conserva las variables{' '}
                    <code>{'{{nombre}}'}</code>, etc., para que las completes en tu campaña.
                </p>
            </div>

            <div className={styles.grid}>
                <div>
                    <h2 className={styles.listTitle}>Plantillas disponibles</h2>
                    <div className={styles.cards} role="listbox" aria-label="Lista de plantillas">
                        {keys.map((key) => {
                            const p = PLANTILLAS_PREDEFINIDAS[key]
                            const selected = selectedKey === key
                            return (
                                <button
                                    key={key}
                                    type="button"
                                    role="option"
                                    aria-selected={selected}
                                    className={`${styles.card} ${selected ? styles.cardSelected : ''}`}
                                    onClick={() => setSelectedKey(key)}
                                >
                                    <p className={styles.cardName}>{p.nombre}</p>
                                    <p className={styles.cardDesc}>{DESCRIPCIONES[key] ?? ''}</p>
                                </button>
                            )
                        })}
                    </div>
                </div>

                <div className={styles.previewPanel}>
                    <div className={styles.actions}>
                        <span className={styles.selectedLabel}>
                            Seleccionada: <strong>{plantillaActual?.nombre}</strong>
                        </span>
                        <Button
                            type="button"
                            label="Descargar .html"
                            icon="pi pi-download"
                            onClick={handleDescargar}
                            disabled={!plantillaActual?.contenido}
                        />
                    </div>
                    <PreviewPlantilla
                        contenido={plantillaActual?.contenido}
                        title="Vista previa (datos de ejemplo)"
                        maxHeight="520px"
                    />
                    <p className={styles.hint}>
                        La descarga incluye el HTML de la plantilla con placeholders; edítalo en tu editor o
                        súbelo donde gestiones tus campañas.
                    </p>
                </div>
            </div>
        </div>
    )
}

PlantillasDescargablesPage.propTypes = {
    infoPage: PropTypes.object
}

export default PlantillasDescargablesPage
