import React, { useState, useEffect } from 'react'
import PropTypes from 'prop-types'
import styles from './GenerarNotaModal.module.css'

// PrimeReact components
import { Dialog } from 'primereact/dialog'
import { Button } from 'primereact/button'
import { InputText } from 'primereact/inputtext'
import { ProgressSpinner } from 'primereact/progressspinner'
import { Message } from 'primereact/message'
import { Card } from 'primereact/card'

// MUI Icons
import SaveIcon from '@mui/icons-material/Save'
import CloseIcon from '@mui/icons-material/Close'
import NoteAddIcon from '@mui/icons-material/NoteAdd'
import InfoIcon from '@mui/icons-material/Info'
import WarningIcon from '@mui/icons-material/Warning'

const GenerarNotaModal = ({
    show = false,
    onHide,
    onGenerarNota,
    casoMasivo = null
}) => {
    const [casoId, setCasoId] = useState('')
    const [isGenerating, setIsGenerating] = useState(false)
    const [error, setError] = useState('')

    // Resetear campos cuando se abre/cierra el modal
    useEffect(() => {
        if (show) {
            setCasoId('')
            setError('')
            setIsGenerating(false)
        }
    }, [show])

    // Validar ID del caso
    const validateCasoId = (id) => {
        if (!id.trim()) {
            return 'El ID del caso es obligatorio'
        }

        if (!/^\d+$/.test(id.trim())) {
            return 'El ID del caso debe ser un número válido'
        }

        if (parseInt(id.trim()) <= 0) {
            return 'El ID del caso debe ser mayor a 0'
        }

        return null
    }

    // Manejar cambio en el ID del caso
    const handleCasoIdChange = (value) => {
        setCasoId(value)
        
        // Limpiar error si existe
        if (error) {
            setError('')
        }
    }

    // Manejar generación de nota
    const handleGenerarNota = async () => {
        const validationError = validateCasoId(casoId)
        
        if (validationError) {
            setError(validationError)
            return
        }

        setIsGenerating(true)
        setError('')

        try {
            await onGenerarNota(parseInt(casoId.trim()))
        } catch (err) {
            setError(err.message || 'Error generando la nota')
        } finally {
            setIsGenerating(false)
        }
    }

    // Manejar envío del formulario (Enter)
    const handleSubmit = (e) => {
        e.preventDefault()
        handleGenerarNota()
    }

    // Header del modal
    const headerTemplate = () => {
        return (
            <div className={styles.modalHeader}>
                <div className={styles.headerContent}>
                    <NoteAddIcon className={styles.headerIcon} />
                    <h3>Generar Nota desde Caso Masivo</h3>
                </div>
                <Button
                    icon={<CloseIcon />}
                    className={styles.closeButton}
                    onClick={onHide}
                    disabled={isGenerating}
                />
            </div>
        )
    }

    // Footer del modal
    const footerTemplate = () => {
        return (
            <div className={styles.modalFooter}>
                <Button
                    label="Cancelar"
                    icon={<CloseIcon />}
                    onClick={onHide}
                    className={styles.cancelButton}
                    disabled={isGenerating}
                />
                <Button
                    label={isGenerating ? "Generando..." : "Generar Nota"}
                    icon={isGenerating ? <ProgressSpinner size="16" /> : <SaveIcon />}
                    onClick={handleGenerarNota}
                    className={styles.generateButton}
                    disabled={isGenerating || !casoId.trim()}
                />
            </div>
        )
    }

    return (
        <Dialog
            visible={show}
            onHide={onHide}
            header={headerTemplate}
            footer={footerTemplate}
            className={styles.modal}
            modal
            closable={false}
            style={{ width: '90vw', maxWidth: '600px' }}
        >
            <div className={styles.modalContent}>
                {/* Información del caso masivo */}
                {casoMasivo && (
                    <Card className={styles.casoMasivoCard}>
                        <div className={styles.casoMasivoHeader}>
                            <InfoIcon className={styles.infoIcon} />
                            <h4>Información del Caso Masivo</h4>
                        </div>
                        
                        <div className={styles.casoMasivoDetails}>
                            <div className={styles.detailRow}>
                                <span className={styles.detailLabel}>ID:</span>
                                <span className={styles.detailValue}>#{casoMasivo.cm_id}</span>
                            </div>
                            
                            <div className={styles.detailRow}>
                                <span className={styles.detailLabel}>Título:</span>
                                <span className={styles.detailValue}>{casoMasivo.cm_titulo}</span>
                            </div>
                            
                            <div className={styles.detailRow}>
                                <span className={styles.detailLabel}>Categoría:</span>
                                <span className={styles.detailValue}>
                                    {casoMasivo.herramienta?.nombre || 'Sin categoría'}
                                </span>
                            </div>
                            
                            <div className={styles.detailRow}>
                                <span className={styles.detailLabel}>Estado:</span>
                                <span className={styles.detailValue}>
                                    {casoMasivo.estado?.nombre || 'Sin estado'}
                                </span>
                            </div>
                        </div>
                        
                        <div className={styles.notaPreview}>
                            <h5>Nota que se generará:</h5>
                            <div 
                                className={styles.notaContent}
                                dangerouslySetInnerHTML={{ 
                                    __html: casoMasivo.cm_nota || 'Sin descripción' 
                                }}
                            />
                        </div>
                    </Card>
                )}

                {/* Formulario para ID del caso */}
                <form onSubmit={handleSubmit} className={styles.form}>
                    <div className={styles.formGroup}>
                        <label htmlFor="casoId" className={styles.label}>
                            ID del Caso donde generar la nota *
                        </label>
                        <InputText
                            id="casoId"
                            value={casoId}
                            onChange={(e) => handleCasoIdChange(e.target.value)}
                            placeholder="Ingrese el ID del caso (ej: 12345)"
                            className={`${styles.input} ${error ? styles.error : ''}`}
                            disabled={isGenerating}
                            autoFocus
                        />
                        
                        {error && (
                            <Message
                                severity="error"
                                text={error}
                                className={styles.errorMessage}
                            />
                        )}
                        
                        <div className={styles.helpText}>
                            <WarningIcon className={styles.warningIcon} />
                            <span>
                                Asegúrese de que el caso existe y está activo antes de generar la nota.
                            </span>
                        </div>
                    </div>
                </form>

                {/* Información adicional */}
                <div className={styles.infoSection}>
                    <h5>¿Qué sucederá al generar la nota?</h5>
                    <ul className={styles.infoList}>
                        <li>Se creará una nueva nota en el caso especificado</li>
                        <li>La nota contendrá la descripción del caso masivo</li>
                        <li>La nota se marcará como automática (generada desde caso masivo)</li>
                        <li>El estado del caso no se modificará</li>
                    </ul>
                </div>
            </div>
        </Dialog>
    )
}

GenerarNotaModal.propTypes = {
    show: PropTypes.bool,
    onHide: PropTypes.func.isRequired,
    onGenerarNota: PropTypes.func.isRequired,
    casoMasivo: PropTypes.shape({
        cm_id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        cm_titulo: PropTypes.string,
        cm_nota: PropTypes.string,
        herramienta: PropTypes.shape({
            nombre: PropTypes.string
        }),
        estado: PropTypes.shape({
            nombre: PropTypes.string
        })
    })
}

export default GenerarNotaModal