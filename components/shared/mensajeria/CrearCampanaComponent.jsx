'use client'

import { useState, useRef } from 'react'
import { Card } from 'primereact/card'
import { InputText } from 'primereact/inputtext'
import { Editor } from 'primereact/editor'
import { FileUpload } from 'primereact/fileupload'
import { Button } from 'primereact/button'
import { Dropdown } from 'primereact/dropdown'
import { Calendar } from 'primereact/calendar'
import { Divider } from 'primereact/divider'
import { Message } from 'primereact/message'
import { ProgressBar } from 'primereact/progressbar'
import { confirmDialog } from 'primereact/confirmdialog'
import PropTypes from 'prop-types'

const CrearCampanaComponent = ({ 
    onCrearCampana, 
    plantillas, 
    loading, 
    showToast, 
    userInfo,
    stylesFile,
}) => {
    // Estados
    const styles = stylesFile ? require(`@/styles/${stylesFile}`) : {}
    const [formData, setFormData] = useState({
        asunto: '',
        plantilla: '',
        idPlantilla: null,
        fechaInicio: new Date()
    })
    const [archivoCSV, setArchivoCSV] = useState(null)
    const [analisisCSV, setAnalisisCSV] = useState(null)
    const [isAnalyzing, setIsAnalyzing] = useState(false)
    const [placeholders, setPlaceholders] = useState([])
    
    // Refs
    const fileUploadRef = useRef(null)
    const editorRef = useRef(null)

    // Opciones de plantillas para el dropdown
    const plantillasOptions = plantillas.map(plantilla => ({
        label: plantilla.nombrePlantilla || `Plantilla ${plantilla.corr_id}`,
        value: plantilla.corr_id,
        plantilla: plantilla.textoPlantilla
    }))

    const editorHeader = (
        <div className="editor-toolbar">
            <span className="ql-formats">
                <button className="ql-bold" aria-label="Bold"></button>
                <button className="ql-italic" aria-label="Italic"></button>
                <button className="ql-underline" aria-label="Underline"></button>
            </span>
            <span className="ql-formats">
                <button className="ql-list" value="ordered" aria-label="Ordered List"></button>
                <button className="ql-list" value="bullet" aria-label="Bullet List"></button>
            </span>
            <span className="ql-formats">
                <button className="ql-link" aria-label="Insert Link"></button>
            </span>
        </div>
    )

    const handleInputChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }))
    }

    const handlePlantillaChange = (e) => {
        const selectedPlantilla = plantillasOptions.find(p => p.value === e.value)
        if (selectedPlantilla) {
            setFormData(prev => ({
                ...prev,
                idPlantilla: selectedPlantilla.value,
                plantilla: selectedPlantilla.plantilla
            }))
            extractPlaceholders(selectedPlantilla.plantilla)
        }
    }

    const extractPlaceholders = (plantillaTexto) => {
        const regex = /\{\{[\s]?[\w]+[\s]?\}\}/g
        const matches = plantillaTexto.match(regex) || []
        setPlaceholders(matches)
    }

    const handleFileSelect = async (e) => {
        if (e.files && e.files.length > 0) {
            const file = e.files[0]
            
            // Validar tipo de archivo
            const allowedTypes = ['text/csv', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']
            if (!allowedTypes.includes(file.type) && !file.name.endsWith('.csv')) {
                showToast('error', 'Error', 'Solo se permiten archivos CSV y Excel (.csv, .xls, .xlsx)')
                fileUploadRef.current.clear()
                return
            }

            // Validar tamaño (máximo 10MB)
            if (file.size > 10 * 1024 * 1024) {
                showToast('error', 'Error', 'El archivo no debe superar los 10MB')
                fileUploadRef.current.clear()
                return
            }

            setArchivoCSV(file)
            await analizarCSV(file)
        }
    }

    const analizarCSV = async (file) => {
        if (!formData.idPlantilla) {
            showToast('warn', 'Advertencia', 'Debe seleccionar una plantilla antes de subir el archivo')
            fileUploadRef.current.clear()
            setArchivoCSV(null)
            return
        }

        setIsAnalyzing(true)
        
        try {
            const formDataToSend = new FormData()
            formDataToSend.append('archivoPlano', file)
            formDataToSend.append('fIdPlantilla', formData.idPlantilla)
            formDataToSend.append('usuario_id', userInfo.id)

            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/mensajeria/analizar_csv`, {
                method: 'POST',
                body: formDataToSend
            })

            const result = await response.json()

            if (result.status === 'error') {
                showToast('error', 'Error', result.message)
                fileUploadRef.current.clear()
                setArchivoCSV(null)
                return
            }

            setAnalisisCSV(result.data)
            showToast('success', 'Éxito', 'Archivo analizado correctamente')
        } catch (error) {
            console.error('Error analizando CSV:', error)
            showToast('error', 'Error', 'No se pudo analizar el archivo')
            fileUploadRef.current.clear()
            setArchivoCSV(null)
        } finally {
            setIsAnalyzing(false)
        }
    }

    const handleSubmit = () => {
        // Validaciones
        if (!formData.asunto.trim()) {
            showToast('warn', 'Advertencia', 'El asunto es requerido')
            return
        }
        if (!formData.plantilla.trim()) {
            showToast('warn', 'Advertencia', 'La plantilla es requerida')
            return
        }
        if (!archivoCSV) {
            showToast('warn', 'Advertencia', 'Debe seleccionar un archivo CSV')
            return
        }
        if (!analisisCSV || analisisCSV.aptos === 0) {
            showToast('warn', 'Advertencia', 'El archivo no tiene emails válidos para enviar')
            return
        }

        confirmDialog({
            message: `¿Está seguro de crear la campaña? Se enviarán ${analisisCSV.aptos} emails.`,
            header: 'Confirmar Creación',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Crear Campaña',
            rejectLabel: 'Cancelar',
            accept: async () => {
                const formDataToSend = new FormData()
                formDataToSend.append('fAsunto', formData.asunto)
                formDataToSend.append('fPlantilla', formData.plantilla)
                formDataToSend.append('fIdPlantilla', formData.idPlantilla || '')
                formDataToSend.append('archivoPlano', archivoCSV)
                formDataToSend.append('cantReg', analisisCSV.aptos)
                formDataToSend.append('fecha_inicio', formData.fechaInicio.toISOString())
                formDataToSend.append('usuario_id', userInfo.id)

                const result = await onCrearCampana(formDataToSend)
                
                if (result.success) {
                    // Limpiar formulario
                    setFormData({
                        asunto: '',
                        plantilla: '',
                        idPlantilla: null,
                        fechaInicio: new Date()
                    })
                    setArchivoCSV(null)
                    setAnalisisCSV(null)
                    setPlaceholders([])
                    if (fileUploadRef.current) {
                        fileUploadRef.current.clear()
                    }
                }
            }
        })
    }

    const renderAnalisisCSV = () => {
        if (!analisisCSV) return null

        return (
            <Card className={styles.analisisCard}>
                <div className="grid">
                    <div className="col-12">
                        <h4 className={styles.sectionSubtitle}>Análisis del Archivo CSV</h4>
                    </div>
                    <div className="col-12 md:col-3">
                        <div className={styles.statItem}>
                            <div className={`${styles.statValue} ${styles.validCount}`}>{analisisCSV.aptos}</div>
                            <div className={styles.statLabel}>Emails válidos</div>
                        </div>
                    </div>
                    <div className="col-12 md:col-3">
                        <div className={styles.statItem}>
                            <div className={`${styles.statValue} ${styles.totalCount}`}>{analisisCSV.registros}</div>
                            <div className={styles.statLabel}>Total registros</div>
                        </div>
                    </div>
                    <div className="col-12 md:col-3">
                        <div className={styles.statItem}>
                            <div className={`${styles.statValue} ${styles.invalidCount}`}>
                                {Array.isArray(analisisCSV.invalidos) ? analisisCSV.invalidos.length : analisisCSV.invalidos}
                            </div>
                            <div className={styles.statLabel}>Emails inválidos</div>
                        </div>
                    </div>
                    <div className="col-12 md:col-3">
                        <div className={styles.statItem}>
                            <div className={`${styles.statValue} ${styles.duplicateCount}`}>
                                {Array.isArray(analisisCSV.repetidos) ? analisisCSV.repetidos.length : analisisCSV.repetidos}
                            </div>
                            <div className={styles.statLabel}>Emails repetidos</div>
                        </div>
                    </div>
                    {analisisCSV.campos && (
                        <div className="col-12">
                            <Divider />
                            <h5 className={styles.sectionSubtitle}>Campos detectados:</h5>
                            <div className={styles.tagContainer}>
                                {analisisCSV.campos.map((campo, index) => (
                                    <span key={index} className="p-tag p-tag-info">
                                        {campo}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </Card>
        )
    }

    return (
        <div className="p-fluid">
            <div className="grid">
                {/* Información de la campaña */}
                <div className="col-12 md:col-6">
                    <Card 
                        title={<span className={styles.sectionTitle}>Información de la Campaña</span>}
                        className={styles.cardContainer}
                    >
                            
                        <div className="field">
                            <label htmlFor="asunto">Asunto del Email *</label>
                            <InputText
                                id="asunto"
                                value={formData.asunto}
                                onChange={(e) => handleInputChange('asunto', e.target.value)}
                                placeholder="Ingrese el asunto del correo..."
                                maxLength={200}
                            />
                        </div>

                        <div className="field">
                            <label htmlFor="plantilla-select">Seleccionar Plantilla</label>
                            <Dropdown
                                id="plantilla-select"
                                value={formData.idPlantilla}
                                options={plantillasOptions}
                                onChange={handlePlantillaChange}
                                placeholder="Seleccione una plantilla..."
                                showClear
                            />
                        </div>

                        <div className="field">
                            <label htmlFor="fecha-inicio">Fecha de Inicio</label>
                            <Calendar
                                id="fecha-inicio"
                                value={formData.fechaInicio}
                                onChange={(e) => handleInputChange('fechaInicio', e.value)}
                                showTime
                                dateFormat="dd/mm/yy"
                                timeFormat="24"
                                placeholder="Seleccione fecha y hora..."
                            />
                        </div>
                    </Card>
                </div>

                {/* Archivo CSV */}
                <div className="col-12 md:col-6">
                    <Card 
                        title={<span className={styles.sectionTitle}>Archivo de Destinatarios</span>}
                        className={styles.cardContainer}
                    >
                        <div className="field">
                            <label htmlFor="archivo-csv">Archivo CSV/Excel *</label>
                            <FileUpload
                                ref={fileUploadRef}
                                mode="basic"
                                name="archivoCSV"
                                accept=".csv,.xls,.xlsx"
                                maxFileSize={10000000}
                                onSelect={handleFileSelect}
                                chooseLabel="Seleccionar Archivo"
                                className="mt-2"
                                auto={false}
                            />
                            <small className="p-text-secondary">
                                Formatos permitidos: CSV, XLS, XLSX. Máximo 10MB.
                                <br />
                                La primera columna debe contener los emails.
                            </small>
                        </div>

                        {isAnalyzing && (
                            <div className="mt-3">
                                <Message severity="info" text="Analizando archivo..." />
                                <ProgressBar mode="indeterminate" className="mt-2" />
                            </div>
                        )}
                    </Card>
                </div>

                {/* Editor de plantilla */}
                <div className="col-12">
                    <Card 
                        title={<span className={styles.sectionTitle}>Plantilla del Mensaje</span>}
                        className={styles.cardContainer}
                    >
                        <div className="field">
                            <label htmlFor="plantilla-editor">Contenido de la Plantilla *</label>
                            <Editor
                                ref={editorRef}
                                value={formData.plantilla}
                                onTextChange={(e) => handleInputChange('plantilla', e.htmlValue)}
                                style={{ height: '300px' }}
                                headerTemplate={editorHeader}
                                placeholder="Escriba aquí el contenido de su mensaje..."
                            />
                        </div>

                        {placeholders.length > 0 && (
                            <div className="mt-3">
                                <h5>Variables disponibles:</h5>
                                <div className="flex flex-wrap gap-2">
                                    {placeholders.map((placeholder, index) => (
                                        <span key={index} className="p-tag p-tag-success">
                                            {placeholder}
                                        </span>
                                    ))}
                                </div>
                                <small className="p-text-secondary">
                                    Estas variables serán reemplazadas con los datos del archivo CSV.
                                </small>
                            </div>
                        )}
                    </Card>
                </div>

                {/* Análisis del CSV */}
                {renderAnalisisCSV()}

                {/* Botones de acción */}
                <div className="col-12">
                    <div className="flex justify-content-end gap-2 mt-3">
                        <Button
                            label="Limpiar"
                            icon="pi pi-times"
                            className="p-button-secondary"
                            onClick={() => {
                                setFormData({
                                    asunto: '',
                                    plantilla: '',
                                    idPlantilla: null,
                                    fechaInicio: new Date()
                                })
                                setArchivoCSV(null)
                                setAnalisisCSV(null)
                                setPlaceholders([])
                                if (fileUploadRef.current) {
                                    fileUploadRef.current.clear()
                                }
                            }}
                        />
                        <Button
                            label="Crear Campaña"
                            icon="pi pi-check"
                            onClick={handleSubmit}
                            loading={loading}
                            disabled={!analisisCSV || analisisCSV.aptos === 0}
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}

CrearCampanaComponent.propTypes = {
    onCrearCampana: PropTypes.func.isRequired,
    plantillas: PropTypes.array.isRequired,
    loading: PropTypes.bool.isRequired,
    showToast: PropTypes.func.isRequired,
    userInfo: PropTypes.object.isRequired,
    stylesFile: PropTypes.string
}

CrearCampanaComponent.defaultProps = {
    stylesFile: ''
}

export default CrearCampanaComponent