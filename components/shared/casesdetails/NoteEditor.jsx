'use client'

import { useState, useRef } from 'react'
import PropTypes from 'prop-types'
import { Button } from 'primereact/button'
import { Editor } from 'primereact/editor'
import { Dropdown } from 'primereact/dropdown'
import { Checkbox } from 'primereact/checkbox'
import { FileUpload } from 'primereact/fileupload'
import Swal from 'sweetalert2'
import styles from './NoteEditor.module.css'

const NoteEditor = ({
    content = '',
    onContentChange,
    onSubmit,
    onClear,
    onCancel,
    stateOptions = [],
    selectedState = null,
    onStateChange,
    isInternalNote = false,
    onInternalNoteChange,
    additionalSupporting = null,
    onFileSelect,
    onFileClear,
    customStyles = {},
    placeholder = 'Escriba aquí su comentario o actualización del caso...',
    editorHeight = '200px',
    showStateSelector = true,
    showFileUpload = true,
    showInternalNoteCheckbox = true,
    submitLabel = 'Radicar Nota',
    clearLabel = 'Limpiar',
    cancelLabel = 'Cancelar',
    fileAccept = 'image/*,application/pdf,.doc,.docx',
    maxFileSize = 5120 * 1024, // 5MB
    allowedExtensions = ['jpg', 'jpeg', 'png', 'pdf', 'doc', 'docx']
}) => {
    const [editorKey, setEditorKey] = useState(0)
    const editorRef = useRef(null)
    const fileUploadRef = useRef(null)

    // Combinar estilos del componente con estilos personalizados
    const mergedStyles = { ...styles, ...customStyles }

    // Configuración del editor de texto enriquecido
    const editorHeader = (
        <div className={mergedStyles.editorToolbar}>
            <span className='ql-formats'>
                <button className='ql-bold' aria-label='Bold'></button>
                <button className='ql-italic' aria-label='Italic'></button>
                <button className='ql-underline' aria-label='Underline'></button>
            </span>
            <span className='ql-formats'>
                <button className='ql-list' value='ordered' aria-label='Ordered List'></button>
                <button className='ql-list' value='bullet' aria-label='Bullet List'></button>
            </span>
            <span className='ql-formats'>
                <button className='ql-link' aria-label='Insert Link'></button>
                <button className='ql-image' aria-label='Insert Image'></button>
            </span>
            <span className='ql-formats'>
                <button className='ql-clean' aria-label='Remove Formatting'></button>
            </span>
        </div>
    )

    const handleFileSelect = (e) => {
        if (e.files && e.files.length > 0) {
            const file = e.files[0]
            const fileExtension = file.name.split('.').pop().toLowerCase()
            
            // Validar extensión del archivo
            if (!allowedExtensions.includes(fileExtension)) {
                Swal.fire({
                    title: 'Tipo de archivo no permitido',
                    text: `Solo se permiten archivos: ${allowedExtensions.join(', ')}.`,
                    icon: 'error',
                    confirmButtonText: 'Ok'
                }).then(() => {
                    if (fileUploadRef.current) {
                        fileUploadRef.current.clear()
                        if (onFileClear) onFileClear()
                    }
                })
                return
            }
            
            // Validar tamaño del archivo
            if (file.size > maxFileSize) {
                const maxSizeMB = (maxFileSize / (1024 * 1024)).toFixed(1)
                Swal.fire({
                    title: 'Archivo demasiado grande',
                    text: `El tamaño máximo permitido es de ${maxSizeMB} MB.`,
                    icon: 'error',
                    confirmButtonText: 'Ok'
                }).then(() => {
                    if (fileUploadRef.current) {
                        fileUploadRef.current.clear()
                        if (onFileClear) onFileClear()
                    }
                })
                return
            }
            
            if (onFileSelect) {
                onFileSelect(e.files[0])
            }
        }
    }

    const handleClear = () => {
        if (onClear) {
            onClear()
        }
        
        // Limpiar el editor y reiniciarlo
        setEditorKey(prev => prev + 1)
        
        // Limpiar archivo si existe
        if (fileUploadRef.current) {
            fileUploadRef.current.clear()
        }
        if (onFileClear) {
            onFileClear()
        }
    }

    const handleSubmit = () => {
        const stripHtml = (html) => {
            const tmp = document.createElement('DIV')
            tmp.innerHTML = html
            return tmp.textContent || tmp.innerText || ''
        }

        const strippedText = stripHtml(content)

        if (!strippedText.trim()) {
            Swal.fire({
                icon: 'warning',
                title: 'Campos incompletos',
                text: 'Debes escribir una nota.',
            })
            return
        }

        if (onSubmit) {
            onSubmit({
                content,
                selectedState,
                isInternalNote,
                additionalSupporting
            })
        }
    }

    const handleFileClear = () => {
        if (fileUploadRef.current && typeof fileUploadRef.current.clear === 'function') {
            fileUploadRef.current.clear()
        }
        if (onFileClear) {
            onFileClear()
        }
    }

    return (
        <div>
            <h3>Nuevo comentario</h3>
            
            {/* Editor de texto enriquecido */}
            <div className={mergedStyles.editorContainer}>
                <Editor
                    key={`editor-${editorKey}`}
                    ref={editorRef}
                    value={content}
                    onTextChange={(e) => {
                        if (onContentChange) {
                            onContentChange(e.htmlValue)
                        }
                    }}
                    style={{ height: editorHeight }}
                    headerTemplate={editorHeader}
                    placeholder={placeholder}
                />
            </div>

            {/* Controles adicionales */}
            <div className={mergedStyles.rowContainer}>
                {/* Componente para subir archivos */}
                {showFileUpload && (
                    <div className={mergedStyles.uploadContainer}>
                        <FileUpload
                            mode='basic'
                            name='additional-supporting'
                            className={`${mergedStyles.fileUpload} p-fileupload-basic`}
                            id='additional-supporting'
                            customUpload
                            ref={fileUploadRef}
                            onClick={handleFileClear}
                            accept={fileAccept}
                            auto={false}
                            onSelect={handleFileSelect}
                            chooseLabel='Elegir archivos'
                            chooseIcon={false}
                            maxFileSize={maxFileSize}
                            chooseOptions={{
                                className: mergedStyles.fileBtn
                            }}
                        />
                    </div>
                )}
                
                {/* Selector de estado */}
                {showStateSelector && (
                    <div className={mergedStyles.selectContainer} style={{ flex: 2, minWidth: '250px' }}>
                        <Dropdown
                            value={selectedState}
                            options={stateOptions}
                            onChange={(e) => {
                                if (onStateChange) {
                                    onStateChange(e.value)
                                }
                            }}
                            placeholder='Estado'
                            className={`${mergedStyles.select} ${mergedStyles.selectInput}`}
                        />
                    </div>
                )}
                
                {/* Checkbox para nota interna */}
                {showInternalNoteCheckbox && (
                    <div className={`${mergedStyles.checkboxContainer} ${mergedStyles.checkboxForceVisible}`}>
                        <Checkbox 
                            inputId='internalNote'
                            checked={isInternalNote}
                            onChange={(e) => {
                                if (onInternalNoteChange) {
                                    onInternalNoteChange(e.checked)
                                }
                            }}
                        />
                        <label htmlFor='internalNote' className={mergedStyles.checkboxLabel}>
                            Nota interna 
                        </label>
                    </div>
                )}
            </div>

            {/* Botones de acción */}
            <div className={mergedStyles.actionBtns}>
                <Button 
                    label={submitLabel}
                    outlined
                    className={mergedStyles.actionBtn}    
                    onClick={handleSubmit}
                />

                <Button 
                    label={clearLabel}
                    outlined
                    className={mergedStyles.actionBtn}
                    onClick={handleClear}
                />

                {onCancel && (
                    <Button 
                        label={cancelLabel}
                        outlined                                                    
                        className={mergedStyles.actionBtn}
                        onClick={onCancel}
                    />
                )}
            </div>
        </div>
    )
}

NoteEditor.propTypes = {
    content: PropTypes.string,
    onContentChange: PropTypes.func,
    onSubmit: PropTypes.func,
    onClear: PropTypes.func,
    onCancel: PropTypes.func,
    stateOptions: PropTypes.arrayOf(PropTypes.shape({
        value: PropTypes.string,
        label: PropTypes.string,
    })),
    selectedState: PropTypes.string,
    onStateChange: PropTypes.func,
    isInternalNote: PropTypes.bool,
    onInternalNoteChange: PropTypes.func,
    additionalSupporting: PropTypes.object,
    onFileSelect: PropTypes.func,
    onFileClear: PropTypes.func,
    customStyles: PropTypes.object,
    placeholder: PropTypes.string,
    editorHeight: PropTypes.string,
    showStateSelector: PropTypes.bool,
    showFileUpload: PropTypes.bool,
    showInternalNoteCheckbox: PropTypes.bool,
    submitLabel: PropTypes.string,
    clearLabel: PropTypes.string,
    cancelLabel: PropTypes.string,
    fileAccept: PropTypes.string,
    maxFileSize: PropTypes.number,
    allowedExtensions: PropTypes.arrayOf(PropTypes.string),
}

export default NoteEditor