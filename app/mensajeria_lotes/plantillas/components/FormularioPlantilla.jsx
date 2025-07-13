'use client'

import { useState, useEffect, useCallback } from 'react'
import { InputText } from 'primereact/inputtext'
import { InputTextarea } from 'primereact/inputtextarea'
import PropTypes from 'prop-types'
import PlantillasPredefinidas from './PlantillasPredefinidas'
import DetectorVariables from './DetectorVariables'
import TabsEditor from './TabsEditor'
import { extractPlaceholders } from '../utils/plantillasUtils'
import stylesMainForm from '@/components/shared/mainForm/mainform.module.css'
import DescriptionIcon from '@mui/icons-material/Description'
import CodeIcon from '@mui/icons-material/Code'
import styles from '@/app/mensajeria_lotes/plantillas/styles/plantillas.module.css'

// ✅ MOVER EditorContent FUERA del componente principal
const EditorContent = ({ 
    formData, 
    handleChange, 
    handleEditorChange, 
    showPredefinidas, 
    handlePlantillaPredefinida,
    placeholders 
}) => (
    <div className={styles.formContainer}>
        {/* Información Básica */}
        <section>
            <div className={stylesMainForm.sectionTitle}>
                <h2><DescriptionIcon />Información Básica</h2>
            </div>
            <div className={styles.sectionInputs}>
                <div className={styles.field}>
                    <label className={styles.label}>
                        Nombre de la Plantilla*
                    </label>
                    <div className={`${styles.inputForm}`}>
                        <InputText
                            value={formData.nombre}
                            onChange={(e) => handleChange('nombre', e.target.value)}
                            placeholder="Ingrese un nombre descriptivo para la plantilla..."
                            className={styles.customedInput}
                        />
                    </div>
                </div>
            </div>
        </section>

        {/* Plantillas Predefinidas */}
        {showPredefinidas && (
            <PlantillasPredefinidas
                onSeleccionar={handlePlantillaPredefinida}
            />
        )}

        {/* Contenido HTML */}
        <section>
            <div className={stylesMainForm.sectionTitle}>
                <h2><CodeIcon />Contenido HTML</h2>
            </div>
            <div className={styles.sectionInputs}>
                <div className={styles.field}>
                    <label className={styles.label}>
                        HTML de la Plantilla*
                    </label>
                    <InputTextarea
                        value={formData.contenido}
                        onChange={handleEditorChange}
                        placeholder="Escriba aquí el contenido HTML de la plantilla..."
                        rows={15}
                        style={{ 
                            width: '100%',
                            minHeight: '400px',
                            fontFamily: 'Monaco, Menlo, "Ubuntu Mono", monospace',
                            fontSize: '14px',
                            lineHeight: '1.5',
                            padding: '15px',
                            border: '1px solid #d1d5db',
                            borderRadius: '6px',
                            backgroundColor: '#f8fafc',
                            resize: 'vertical'
                        }}
                    />
                    <small style={{ 
                        display: 'block', 
                        marginTop: '0.5rem', 
                        color: '#6c757d',
                        fontSize: '0.8rem'
                    }}>
                    Escriba HTML directamente en el editor. Use variables como {'{{nombre}}'}, {'{{email}}'}, etc. El editor usa fuente monospace para mejor legibilidad del código.
                    </small>
                </div>
            </div>
        </section>

        {/* Variables Detectadas */}
        <DetectorVariables placeholders={placeholders} />
    </div>
)

const FormularioPlantilla = ({
    initialData = { nombre: '', contenido: '' },
    onChange,
    showPredefinidas = true,
    className = ''
}) => {
    const [formData, setFormData] = useState(initialData)
    const [placeholders, setPlaceholders] = useState([])

    
    useEffect(() => {
        // Solo actualizar si realmente cambió
        if (formData.nombre !== initialData.nombre || formData.contenido !== initialData.contenido) {
            setFormData(initialData)
            setPlaceholders(extractPlaceholders(initialData.contenido || ''))
        }
    }, [initialData.nombre, initialData.contenido]) 

    
    const handleChange = useCallback((field, value) => {
        setFormData(prev => {
            const newData = { ...prev, [field]: value }
            
            // ✅ Llamar onChange de forma asíncrona para evitar problemas de render
            setTimeout(() => {
                if (onChange) {
                    onChange(newData)
                }
            }, 0)
            
            return newData
        })

        // Handle placeholders separately
        if (field === 'contenido') {
            setPlaceholders(extractPlaceholders(value))
        }
    }, []) // ✅ Sin dependencias que cambien

    // ✅ Optimizar handleEditorChange
    const handleEditorChange = useCallback((e) => {
        const newContent = e.target.value || ''
        handleChange('contenido', newContent)
    }, [handleChange])

    // ✅ Manejar selección de plantilla predefinida
    const handlePlantillaPredefinida = useCallback(({ nombre, contenido }) => {
        const newData = { nombre, contenido }
        setFormData(newData)
        setPlaceholders(extractPlaceholders(contenido))
        
        // ✅ Llamar onChange de forma asíncrona
        setTimeout(() => {
            if (onChange) {
                onChange(newData)
            }
        }, 0)
    }, [onChange])

    return (
        <div className={className}>
            <TabsEditor
                contenido={formData.contenido}
                previewTitle="Vista previa con datos simulados:"
            >
                <EditorContent 
                    formData={formData}
                    handleChange={handleChange}
                    handleEditorChange={handleEditorChange}
                    showPredefinidas={showPredefinidas}
                    handlePlantillaPredefinida={handlePlantillaPredefinida}
                    placeholders={placeholders}
                />
            </TabsEditor>
        </div>
    )
}

FormularioPlantilla.propTypes = {
    initialData: PropTypes.shape({
        nombre: PropTypes.string,
        contenido: PropTypes.string
    }),
    onChange: PropTypes.func,
    showPredefinidas: PropTypes.bool,
    className: PropTypes.string
}
EditorContent.propTypes = {
    formData: PropTypes.shape({
        nombre: PropTypes.string,
        contenido: PropTypes.string
    }).isRequired,
    handleChange: PropTypes.func.isRequired,
    handleEditorChange: PropTypes.func.isRequired,
    showPredefinidas: PropTypes.bool,
    handlePlantillaPredefinida: PropTypes.func.isRequired,
    placeholders: PropTypes.arrayOf(PropTypes.string).isRequired
}

EditorContent.defaultProps = {
    showPredefinidas: true
}
export default FormularioPlantilla