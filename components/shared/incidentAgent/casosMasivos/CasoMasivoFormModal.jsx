import React, { useState, useEffect, useRef } from 'react'
import PropTypes from 'prop-types'
import styles from './CasoMasivoFormModal.module.css'

// PrimeReact components
import { Dialog } from 'primereact/dialog'
import { Button } from 'primereact/button'
import { InputText } from 'primereact/inputtext'
import { Dropdown } from 'primereact/dropdown'
import { InputTextarea } from 'primereact/inputtextarea'
import { FileUpload } from 'primereact/fileupload'
import { ProgressSpinner } from 'primereact/progressspinner'
import { Message } from 'primereact/message'

// MUI Icons
import SaveIcon from '@mui/icons-material/Save'
import CloseIcon from '@mui/icons-material/Close'
import CloudUploadIcon from '@mui/icons-material/CloudUpload'
import DeleteIcon from '@mui/icons-material/Delete'

const CasoMasivoFormModal = ({
    show = false,
    onHide,
    onSubmit,
    masterData = {},
    isLoading = false
}) => {
    const fileUploadRef = useRef(null)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [errors, setErrors] = useState({})
    
    // Estados del formulario
    const [formData, setFormData] = useState({
        categoria: null,
        tipo_nota: null,
        estado: null,
        titulo: '',
        descripcion: ''
    })
    
    const [selectedFiles, setSelectedFiles] = useState([])

    // Resetear formulario cuando se abre/cierra el modal
    useEffect(() => {
        if (show) {
            resetForm()
        }
    }, [show])

    const resetForm = () => {
        setFormData({
            categoria: null,
            tipo_nota: null,
            estado: null,
            titulo: '',
            descripcion: ''
        })
        setSelectedFiles([])
        setErrors({})
        setIsSubmitting(false)
        
        // Limpiar file upload
        if (fileUploadRef.current) {
            fileUploadRef.current.clear()
        }
    }

    // Manejar cambios en campos del formulario
    const handleInputChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }))
        
        // Limpiar error del campo si existe
        if (errors[field]) {
            setErrors(prev => ({
                ...prev,
                [field]: null
            }))
        }
    }

    // Validar formulario
    const validateForm = () => {
        const newErrors = {}

        if (!formData.categoria) {
            newErrors.categoria = 'La categoría es obligatoria'
        }

        if (!formData.tipo_nota) {
            newErrors.tipo_nota = 'El tipo de nota es obligatorio'
        }

        if (!formData.estado) {
            newErrors.estado = 'El estado es obligatorio'
        }

        if (!formData.titulo.trim()) {
            newErrors.titulo = 'El título es obligatorio'
        } else if (formData.titulo.trim().length < 5) {
            newErrors.titulo = 'El título debe tener al menos 5 caracteres'
        } else if (formData.titulo.trim().length > 255) {
            newErrors.titulo = 'El título no puede exceder 255 caracteres'
        }

        if (!formData.descripcion.trim()) {
            newErrors.descripcion = 'La descripción es obligatoria'
        } else if (formData.descripcion.trim().length < 10) {
            newErrors.descripcion = 'La descripción debe tener al menos 10 caracteres'
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    // Manejar archivos seleccionados
    const onFileSelect = (e) => {
        setSelectedFiles(e.files)
    }

    const onFileRemove = (file) => {
        const updatedFiles = selectedFiles.filter(f => f !== file)
        setSelectedFiles(updatedFiles)
    }

    const onFileClear = () => {
        setSelectedFiles([])
    }

    // Manejar envío del formulario
    const handleSubmit = async (e) => {
        e.preventDefault()
        
        if (!validateForm()) {
            return
        }

        setIsSubmitting(true)

        try {
            // Crear FormData para envío
            const submitData = new FormData()
            
            submitData.append('categoria', formData.categoria)
            submitData.append('tipo_nota', formData.tipo_nota)
            submitData.append('estado', formData.estado)
            submitData.append('titulo', formData.titulo.trim())
            submitData.append('descripcion', formData.descripcion.trim())

            // Agregar archivos si existen
            selectedFiles.forEach((file, index) => {
                submitData.append('files[]', file)
            })

            await onSubmit(submitData)

        } catch (error) {
            console.error('Error enviando formulario:', error)
        } finally {
            setIsSubmitting(false)
        }
    }

    // Template personalizado para FileUpload
    const customUploadOptions = {
        icon: <CloudUploadIcon />,
        iconOnly: true,
        className: styles.uploadButton
    }

    const itemTemplate = (file, props) => {
        return (
            <div className={styles.fileItem}>
                <div className={styles.fileInfo}>
                    <span className={styles.fileName}>{file.name}</span>
                    <span className={styles.fileSize}>
                        {(file.size / 1024).toFixed(2)} KB
                    </span>
                </div>
                <Button
                    icon={<DeleteIcon />}
                    className={styles.removeFileBtn}
                    onClick={() => onFileRemove(file)}
                    size="small"
                />
            </div>
        )
    }

    const emptyTemplate = () => {
        return (
            <div className={styles.emptyUpload}>
                <CloudUploadIcon className={styles.uploadIcon} />
                <p>Arrastra archivos aquí o haz clic para seleccionar</p>
                <small>
                    Formatos válidos: gif, jpg, jpeg, png, pdf, doc, docx, xls, xlsx, bmp, ppt, pptx, csv, zip, html, tif
                </small>
                <small>Tamaño máximo: 2MB por archivo</small>
            </div>
        )
    }

    // Header del modal
    const headerTemplate = () => {
        return (
            <div className={styles.modalHeader}>
                <h3>Crear Nuevo Caso Masivo</h3>
                <Button
                    icon={<CloseIcon />}
                    className={styles.closeButton}
                    onClick={onHide}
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
                    disabled={isSubmitting}
                />
                <Button
                    label={isSubmitting ? "Guardando..." : "Crear Caso"}
                    icon={isSubmitting ? <ProgressSpinner size="16" /> : <SaveIcon />}
                    onClick={handleSubmit}
                    className={styles.submitButton}
                    disabled={isSubmitting}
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
            style={{ width: '90vw', maxWidth: '700px' }}
        >
            <div className={styles.modalContent}>
                {isLoading && (
                    <div className={styles.loadingOverlay}>
                        <ProgressSpinner size="50" />
                        <p>Cargando datos del sistema...</p>
                    </div>
                )}

                <form onSubmit={handleSubmit} className={styles.form}>
                    {/* Categoría */}
                    <div className={styles.formGroup}>
                        <label htmlFor="categoria" className={styles.label}>
                            Categoría *
                        </label>
                        <Dropdown
                            id="categoria"
                            value={formData.categoria}
                            onChange={(e) => handleInputChange('categoria', e.value)}
                            options={masterData.categorias || []}
                            optionLabel="label"
                            optionValue="value"
                            placeholder="Seleccione una categoría"
                            className={`${styles.dropdown} ${errors.categoria ? styles.error : ''}`}
                            disabled={isSubmitting}
                        />
                        {errors.categoria && (
                            <Message
                                severity="error"
                                text={errors.categoria}
                                className={styles.errorMessage}
                            />
                        )}
                    </div>

                    {/* Tipo de Nota */}
                    <div className={styles.formGroup}>
                        <label htmlFor="tipo_nota" className={styles.label}>
                            Tipo de Nota *
                        </label>
                        <Dropdown
                            id="tipo_nota"
                            value={formData.tipo_nota}
                            onChange={(e) => handleInputChange('tipo_nota', e.value)}
                            options={masterData.tiposNota || []}
                            optionLabel="label"
                            optionValue="value"
                            placeholder="Seleccione el tipo de nota"
                            className={`${styles.dropdown} ${errors.tipo_nota ? styles.error : ''}`}
                            disabled={isSubmitting}
                        />
                        {errors.tipo_nota && (
                            <Message
                                severity="error"
                                text={errors.tipo_nota}
                                className={styles.errorMessage}
                            />
                        )}
                    </div>

                    {/* Estado */}
                    <div className={styles.formGroup}>
                        <label htmlFor="estado" className={styles.label}>
                            Estado *
                        </label>
                        <Dropdown
                            id="estado"
                            value={formData.estado}
                            onChange={(e) => handleInputChange('estado', e.value)}
                            options={masterData.estados || []}
                            optionLabel="label"
                            optionValue="value"
                            placeholder="Seleccione el estado"
                            className={`${styles.dropdown} ${errors.estado ? styles.error : ''}`}
                            disabled={isSubmitting}
                        />
                        {errors.estado && (
                            <Message
                                severity="error"
                                text={errors.estado}
                                className={styles.errorMessage}
                            />
                        )}
                    </div>

                    {/* Título */}
                    <div className={styles.formGroup}>
                        <label htmlFor="titulo" className={styles.label}>
                            Título del Evento Masivo *
                        </label>
                        <InputText
                            id="titulo"
                            value={formData.titulo}
                            onChange={(e) => handleInputChange('titulo', e.target.value)}
                            placeholder="Ingrese el título del caso masivo"
                            className={`${styles.input} ${errors.titulo ? styles.error : ''}`}
                            disabled={isSubmitting}
                            maxLength={255}
                        />
                        {errors.titulo && (
                            <Message
                                severity="error"
                                text={errors.titulo}
                                className={styles.errorMessage}
                            />
                        )}
                        <small className={styles.charCounter}>
                            {formData.titulo.length}/255 caracteres
                        </small>
                    </div>

                    {/* Descripción */}
                    <div className={styles.formGroup}>
                        <label htmlFor="descripcion" className={styles.label}>
                            Nota que se asignará en el caso *
                        </label>
                        <InputTextarea
                            id="descripcion"
                            value={formData.descripcion}
                            onChange={(e) => handleInputChange('descripcion', e.target.value)}
                            placeholder="Ingrese la descripción detallada del caso masivo"
                            className={`${styles.textarea} ${errors.descripcion ? styles.error : ''}`}
                            disabled={isSubmitting}
                            rows={6}
                            autoResize
                        />
                        {errors.descripcion && (
                            <Message
                                severity="error"
                                text={errors.descripcion}
                                className={styles.errorMessage}
                            />
                        )}
                        <small className={styles.charCounter}>
                            {formData.descripcion.length} caracteres
                        </small>
                    </div>

                    {/* Archivos */}
                    <div className={styles.formGroup}>
                        <label className={styles.label}>
                            Archivos de Evidencia
                        </label>
                        <FileUpload
                            ref={fileUploadRef}
                            mode="advanced"
                            multiple
                            accept="image/*,.pdf,.xls,.xlsx,.doc,.docx,.ppt,.pptx,.csv,.zip,.html,.tif"
                            maxFileSize={2097152} // 2MB
                            onSelect={onFileSelect}
                            onRemove={onFileRemove}
                            onClear={onFileClear}
                            emptyTemplate={emptyTemplate}
                            itemTemplate={itemTemplate}
                            chooseOptions={customUploadOptions}
                            uploadOptions={{ style: { display: 'none' } }}
                            cancelOptions={{ style: { display: 'none' } }}
                            className={styles.fileUpload}
                            disabled={isSubmitting}
                        />
                    </div>
                </form>
            </div>
        </Dialog>
    )
}

CasoMasivoFormModal.propTypes = {
    show: PropTypes.bool,
    onHide: PropTypes.func.isRequired,
    onSubmit: PropTypes.func.isRequired,
    masterData: PropTypes.object,
    isLoading: PropTypes.bool
}

export default CasoMasivoFormModal