'use client'

import { useState, useEffect } from 'react'
import PropTypes from 'prop-types'
import stylesImputForm from '../inputForm.module.css'
import CancelRoundedIcon from '@mui/icons-material/CancelRounded'

const UploadFile = ({
    children,
    name,
    required = false,
    valueProp,
    specialConf,
    disabled = false,
}) => {
    const {
        setValueState,
        accept,
        onSuccess,
        onChange,
        onChangeSecondary,
        maxFileSize,
        maxFileNameLength = 20 // Valor predeterminado para la longitud máxima
    } = specialConf
    const [fileName, setFileName] = useState('')
    const [displayFileName, setDisplayFileName] = useState('') // Nombre truncado para mostrar
    const [fileSelected, setFileSelected] = useState(false)
    const [error, setError] = useState(null)
    
    useEffect(() => {
        // Reset estado cuando cambia valueProp (por ejemplo, al limpiar formulario)
        if (!valueProp) {
            setFileName('')
            setDisplayFileName('')
            setFileSelected(false)
            setError(null)
        }
    }, [valueProp])

    // Función para truncar el nombre del archivo manteniendo la extensión
    const truncateFileName = (fullName, maxLength) => {
        // Verificamos si el nombre ya es corto
        if (fullName.length <= maxLength) {
            return fullName
        }
        
        // Obtenemos la extensión del archivo
        const lastDotIndex = fullName.lastIndexOf('.')
        
        // Si no hay extensión, simplemente truncamos y agregamos puntos suspensivos
        if (lastDotIndex === -1) {
            return fullName.substring(0, maxLength - 3) + '...'
        }
        
        // Separamos el nombre y la extensión
        const extension = fullName.substring(lastDotIndex)
        const name = fullName.substring(0, lastDotIndex)
        
        // Calculamos cuántos caracteres podemos mostrar del nombre
        // teniendo en cuenta la extensión y los puntos suspensivos
        const truncatedNameLength = maxLength - extension.length - 3
        
        // Si no hay espacio suficiente, mostramos sólo los primeros caracteres del nombre
        if (truncatedNameLength <= 0) {
            return name.substring(0, 3) + '...' + extension
        }
        
        // Truncamos el nombre y concatenamos los puntos suspensivos y la extensión
        return name.substring(0, truncatedNameLength) + '...' + extension
    }

    const handleChange = (event) => {
        setError(null)
        const fileObject = event.target.files[0]
        if (fileObject) {
            // Validar tamaño del archivo si se especificó un máximo
            if (maxFileSize && fileObject.size > maxFileSize) {
                const maxSizeMB = (maxFileSize / (1024 * 1024)).toFixed(1)
                setError(`El archivo excede el tamaño máximo permitido (${maxSizeMB} MB)`)
                return
            }

            const extension = fileObject.name.split('.').pop()
            setFileName(fileObject.name)
            // Truncar el nombre del archivo para mostrarlo
            setDisplayFileName(truncateFileName(fileObject.name, maxFileNameLength))
            setFileSelected(true)

            // Actualizar el estado directamente con el archivo
            setValueState(prevState => ({
                ...prevState,
                [name]: fileObject
            }))
            // Log para debugging
            console.log(`Archivo seleccionado: ${fileObject.name} (${fileObject.size} bytes)`)

            // Llamar a callbacks definidos
            if (onChange) {
                onChange(fileObject)
            }
            if (onChangeSecondary) {
                onChangeSecondary()
            }
            if (onSuccess) {
                onSuccess(fileObject, extension)
            }
        }
    }

    const clearFile = (e) => {
        e.preventDefault()
        setFileName('')
        setDisplayFileName('')
        setFileSelected(false)
        setError(null)

        // Limpiar archivo del estado
        setValueState(prevState => ({
            ...prevState,
            [name]: null
        }))

        // Resetear el input de archivo
        const fileInput = document.getElementById(name)
        if (fileInput) fileInput.value = ''
    }

    return (
        <div className={stylesImputForm.uploadFileContainer}>
            <div className={stylesImputForm.fileInputWrapper}>
                <label className={stylesImputForm.inputFileLabel} htmlFor={name}>{'Seleccionar archivo'}</label>
                <input
                    accept={accept}
                    type='file'
                    name={name}
                    id={name}
                    onChange={handleChange}
                    required={required}
                    className={stylesImputForm.inputFile}
                    disabled={disabled}
                />

                {fileSelected && (
                    <div className={stylesImputForm['selected-file-content']}>
                        <span 
                            className={stylesImputForm['file-label']} 
                            title={fileName} // Muestra el nombre completo en el tooltip
                        >
                            {displayFileName}
                        </span>
                        <button
                            onClick={clearFile}
                            className={stylesImputForm.clearButton}
                            type='button'
                        >
                            {<CancelRoundedIcon color='error' />}
                        </button>
                    </div>
                )}

                {error && (
                    <div className={stylesImputForm.errorMessage || 'error-message'}>
                        {error}
                    </div>
                )}
            </div>

            {/* Render children only if it exists */}
            {children}
        </div>
    )
}

UploadFile.propTypes = {
    children: PropTypes.node,
    name: PropTypes.string.isRequired,
    required: PropTypes.bool,
    valueProp: PropTypes.any,
    specialConf: PropTypes.object.isRequired,
    disabled: PropTypes.bool,
    label: PropTypes.string
}

export default UploadFile