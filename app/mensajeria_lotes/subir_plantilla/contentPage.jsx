'use client'

import { useState, useEffect, useContext, useRef } from 'react'
import { Card } from 'primereact/card'
import { FileUpload } from 'primereact/fileupload'
import { Button } from 'primereact/button'
import { InputText } from 'primereact/inputtext'
import { Message } from 'primereact/message'
import { ProgressBar } from 'primereact/progressbar'
import { Toast } from 'primereact/toast'
import { Dialog } from 'primereact/dialog'
import { Divider } from 'primereact/divider'
import PropTypes from 'prop-types'
import AppContext from '@/context/appContext'
import SaveRoute from '@/components/protectedRoute/saveRoute'
import ConsumerAPIFormData from '@/components/shared/consumerAPI/consumerAPIFormData'
import useRegisterVisit from '@/components/customHooks/private/useRegisterVisit'
import styles from './subirPlantilla.module.css'

const SubirPlantillaPage = ({
    infoPage = {
        title: 'Subir Plantilla desde Archivo',
        route: '/mensajeria_lotes/subir_plantilla',
        role: 'Mensajería Masiva'
    }
}) => {
    // Context
    const { changeTitle, showNavbar, showLoader, changeUserInfo, appState } = useContext(AppContext.Context)
    const { userInfo } = appState
    const registerVisit = useRegisterVisit()
    const toast = useRef(null)

    // Estados
    const [nombrePlantilla, setNombrePlantilla] = useState('')
    const [archivoSeleccionado, setArchivoSeleccionado] = useState(null)
    const [contenidoPlantilla, setContenidoPlantilla] = useState('')
    const [showPreview, setShowPreview] = useState(false)
    const [loading, setLoading] = useState(false)
    const [uploadProgress, setUploadProgress] = useState(0)
    const fileUploadRef = useRef(null)

    // Efectos
    useEffect(() => {
        const initPage = async () => {
            try {
                showLoader(true)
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
                registerVisit('Mensajería Masiva - Subir Plantilla')
            } catch (error) {
                console.error('Error inicializando la página:', error)
            } finally {
                showLoader(false)
            }
        }

        initPage()
    }, [])

    // Métodos
    const showToast = (severity, summary, detail) => {
        if (toast.current) {
            toast.current.show({
                severity,
                summary,
                detail,
                life: 3000
            })
        }
    }

    const handleFileSelect = async (e) => {
        if (e.files && e.files.length > 0) {
            const file = e.files[0]
            
            // Validar tipo de archivo
            const allowedTypes = [
                'text/html', 
                'text/plain', 
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                'application/msword'
            ]
            
            const isValidType = allowedTypes.includes(file.type) || 
                               file.name.endsWith('.html') || 
                               file.name.endsWith('.htm') || 
                               file.name.endsWith('.txt') ||
                               file.name.endsWith('.docx') ||
                               file.name.endsWith('.doc')

            if (!isValidType) {
                showToast('error', 'Error', 'Solo se permiten archivos HTML, TXT, DOC y DOCX')
                fileUploadRef.current.clear()
                return
            }

            // Validar tamaño (máximo 5MB)
            if (file.size > 5 * 1024 * 1024) {
                showToast('error', 'Error', 'El archivo no debe superar los 5MB')
                fileUploadRef.current.clear()
                return
            }

            setArchivoSeleccionado(file)
            
            // Si no tiene nombre, usar el nombre del archivo (sin extensión)
            if (!nombrePlantilla) {
                const fileName = file.name.replace(/\.[^/.]+$/, '')
                setNombrePlantilla(fileName)
            }

            // Leer el contenido del archivo
            await leerContenidoArchivo(file)
        }
    }

    const leerContenidoArchivo = async (file) => {
        setLoading(true)
        
        try {
            const reader = new FileReader()
            
            reader.onload = async (e) => {
                let contenido = e.target.result
                
                // Si es un archivo de Word, necesitamos procesarlo diferente
                if (file.name.endsWith('.docx') || file.name.endsWith('.doc')) {
                    // Para archivos Word, enviamos al servidor para procesamiento
                    await procesarArchivoWord(file)
                } else {
                    // Para HTML y TXT, podemos leerlo directamente
                    setContenidoPlantilla(contenido)
                    setShowPreview(true)
                }
            }
            
            reader.onerror = () => {
                showToast('error', 'Error', 'No se pudo leer el archivo')
            }
            
            if (file.name.endsWith('.docx') || file.name.endsWith('.doc')) {
                reader.readAsArrayBuffer(file)
            } else {
                reader.readAsText(file)
            }
        } catch (error) {
            console.error('Error leyendo archivo:', error)
            showToast('error', 'Error', 'Error al procesar el archivo')
        } finally {
            setLoading(false)
        }
    }

    const procesarArchivoWord = async (file) => {
        try {
            const formData = new FormData()
            formData.append('archivo', file)
            formData.append('usuario_id', userInfo.id)

            const { data, status, message } = await ConsumerAPIFormData({
                url: `${process.env.NEXT_PUBLIC_API_URL}/mensajeria_lotes/procesar_archivo_word`,
                method: 'POST',
                body: formData,
                isFormData: true
            })

            if (status === 'error') {
                showToast('error', 'Error', message)
                return
            }

            setContenidoPlantilla(data.contenido || '')
            setShowPreview(true)
        } catch (error) {
            console.error('Error procesando archivo Word:', error)
            showToast('error', 'Error', 'No se pudo procesar el archivo Word')
        }
    }

    const handleGuardarPlantilla = async () => {
        if (!nombrePlantilla.trim()) {
            showToast('warn', 'Advertencia', 'El nombre de la plantilla es requerido')
            return
        }
        
        if (!contenidoPlantilla.trim()) {
            showToast('warn', 'Advertencia', 'El contenido de la plantilla es requerido')
            return
        }

        setLoading(true)
        
        try {
            const formData = new FormData()
            formData.append('nombre', nombrePlantilla)
            formData.append('contenido', contenidoPlantilla)
            formData.append('usuario_id', userInfo.id)
            if (archivoSeleccionado) {
                formData.append('archivo_original', archivoSeleccionado)
            }

            const { status, message } = await ConsumerAPIFormData({
                url: `${process.env.NEXT_PUBLIC_API_URL}/mensajeria_lotes/crear_plantilla_desde_archivo`,
                method: 'POST',
                body: formData,
                isFormData: true,
                onUploadProgress: (progressEvent) => {
                    const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total)
                    setUploadProgress(progress)
                }
            })

            if (status === 'error') {
                showToast('error', 'Error', message)
                return
            }

            showToast('success', 'Éxito', 'Plantilla creada correctamente desde archivo')
            limpiarFormulario()
        } catch (error) {
            console.error('Error guardando plantilla:', error)
            showToast('error', 'Error', 'No se pudo guardar la plantilla')
        } finally {
            setLoading(false)
            setUploadProgress(0)
        }
    }

    const limpiarFormulario = () => {
        setNombrePlantilla('')
        setArchivoSeleccionado(null)
        setContenidoPlantilla('')
        setShowPreview(false)
        if (fileUploadRef.current) {
            fileUploadRef.current.clear()
        }
    }

    const extractPlaceholders = (contenido) => {
        const regex = /\{\{[\s]?[\w]+[\s]?\}\}/g
        const matches = contenido.match(regex) || []
        return [...new Set(matches)]
    }

    const placeholders = extractPlaceholders(contenidoPlantilla)

    const dialogFooter = (
        <div>
            <Button 
                label="Cerrar" 
                icon="pi pi-times" 
                onClick={() => setShowPreview(false)}
                className="p-button-secondary"
            />
            <Button
                label="Guardar Plantilla"
                icon="pi pi-check"
                onClick={handleGuardarPlantilla}
                className="p-button-primary ml-2"
                loading={loading}
            />
        </div>
    )

    const customUploadHandler = ({ files }) => {
        handleFileSelect({ files })
    }

    return (
        <div className={styles.container}>
            <Toast ref={toast} />
            
            <div className="grid">
                <div className="col-12">
                    <Card title="Subir Plantilla desde Archivo" className={styles.mainCard}>
                        <div className="p-fluid">
                            <div className="field">
                                <label htmlFor="nombre-plantilla">Nombre de la Plantilla *</label>
                                <InputText
                                    id="nombre-plantilla"
                                    value={nombrePlantilla}
                                    onChange={(e) => setNombrePlantilla(e.target.value)}
                                    placeholder="Ingrese un nombre descriptivo para la plantilla..."
                                    maxLength={100}
                                />
                                <small className="p-text-secondary">
                                    Este nombre ayudará a identificar la plantilla en el listado.
                                </small>
                            </div>

                            <Divider />

                            <div className="field">
                                <label htmlFor="archivo-plantilla">Seleccionar Archivo *</label>
                                <FileUpload
                                    ref={fileUploadRef}
                                    mode="basic"
                                    name="archivo-plantilla"
                                    accept=".html,.htm,.txt,.doc,.docx"
                                    maxFileSize={5000000}
                                    onSelect={handleFileSelect}
                                    customUpload
                                    uploadHandler={customUploadHandler}
                                    chooseLabel="Seleccionar Archivo"
                                    className={styles.fileUpload}
                                    auto={false}
                                />
                                <small className="p-text-secondary">
                                    Formatos permitidos: HTML, TXT, DOC, DOCX. Máximo 5MB.
                                </small>
                            </div>

                            {loading && (
                                <div className="field">
                                    <Message severity="info" text="Procesando archivo..." />
                                    {uploadProgress > 0 && (
                                        <ProgressBar value={uploadProgress} className="mt-2" />
                                    )}
                                </div>
                            )}

                            {archivoSeleccionado && (
                                <div className="field">
                                    <Message 
                                        severity="success" 
                                        text={`Archivo seleccionado: ${archivoSeleccionado.name} (${(archivoSeleccionado.size / 1024).toFixed(2)} KB)`} 
                                    />
                                </div>
                            )}

                            {contenidoPlantilla && (
                                <div className="field">
                                    <div className={styles.previewSection}>
                                        <h4>Vista Previa del Contenido</h4>
                                        <div className={styles.contentPreview}>
                                            <div 
                                                dangerouslySetInnerHTML={{ __html: contenidoPlantilla.substring(0, 500) }}
                                            />
                                            {contenidoPlantilla.length > 500 && (
                                                <div className={styles.truncated}>
                                                    ... (contenido truncado)
                                                </div>
                                            )}
                                        </div>
                                        
                                        {placeholders.length > 0 && (
                                            <div className={styles.placeholdersSection}>
                                                <h5>Variables detectadas:</h5>
                                                <div className={styles.placeholderTags}>
                                                    {placeholders.map((placeholder, index) => (
                                                        <span key={index} className={styles.placeholderTag}>
                                                            {placeholder}
                                                        </span>
                                                    ))}
                                                </div>
                                                <small className="text-gray-600">
                                                    Estas variables serán reemplazadas con datos del CSV al enviar campañas.
                                                </small>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            <div className="field">
                                <div className={styles.actionButtons}>
                                    <Button
                                        label="Limpiar"
                                        icon="pi pi-times"
                                        className="p-button-secondary"
                                        onClick={limpiarFormulario}
                                    />
                                    {contenidoPlantilla && (
                                        <Button
                                            label="Ver Contenido Completo"
                                            icon="pi pi-eye"
                                            className="p-button-info"
                                            onClick={() => setShowPreview(true)}
                                        />
                                    )}
                                    <Button
                                        label="Guardar Plantilla"
                                        icon="pi pi-check"
                                        onClick={handleGuardarPlantilla}
                                        loading={loading}
                                        disabled={!nombrePlantilla || !contenidoPlantilla}
                                    />
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>

                <div className="col-12">
                    <Card title="Instrucciones" className={styles.instructionsCard}>
                        <div className={styles.instructions}>
                            <h5>Formatos de archivo soportados:</h5>
                            <ul>
                                <li><strong>HTML (.html, .htm):</strong> Archivos HTML con formato y estilos</li>
                                <li><strong>Texto plano (.txt):</strong> Archivos de texto sin formato</li>
                                <li><strong>Word (.doc, .docx):</strong> Documentos de Microsoft Word</li>
                            </ul>

                            <h5>Variables en plantillas:</h5>
                            <p>
                                Puede usar variables en sus plantillas usando la sintaxis <code>{`{{variable}}`}</code>. 
                                Por ejemplo: <code>{`{{nombre}}`}</code>, <code>{`{{email}}`}</code>, <code>{`{{empresa}}`}</code>.
                            </p>
                            <p>
                                Estas variables serán reemplazadas automáticamente con los datos de su archivo CSV 
                                cuando envíe campañas de email masivo.
                            </p>

                            <h5>Consejos:</h5>
                            <ul>
                                <li>Use nombres descriptivos para sus plantillas</li>
                                <li>Mantenga el tamaño de archivo por debajo de 5MB</li>
                                <li>Revise la vista previa antes de guardar</li>
                                <li>Asegúrese de que las variables coincidan con las columnas de su CSV</li>
                            </ul>
                        </div>
                    </Card>
                </div>
            </div>

            {/* Dialog Vista Previa Completa */}
            <Dialog
                visible={showPreview}
                onHide={() => setShowPreview(false)}
                header={`Vista Previa: ${nombrePlantilla || 'Sin nombre'}`}
                style={{ width: '90vw', maxWidth: '900px' }}
                footer={dialogFooter}
                modal
                resizable={false}
                maximizable
            >
                <div className={styles.fullPreview}>
                    <div 
                        className={styles.contentFull}
                        dangerouslySetInnerHTML={{ __html: contenidoPlantilla }}
                    />
                    
                    {placeholders.length > 0 && (
                        <div className={styles.placeholdersSection}>
                            <Divider />
                            <h5>Variables detectadas ({placeholders.length}):</h5>
                            <div className={styles.placeholderTags}>
                                {placeholders.map((placeholder, index) => (
                                    <span key={index} className={styles.placeholderTag}>
                                        {placeholder}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </Dialog>
        </div>
    )
}

SubirPlantillaPage.propTypes = {
    infoPage: PropTypes.object
}

export default SubirPlantillaPage