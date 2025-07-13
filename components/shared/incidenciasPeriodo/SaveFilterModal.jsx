'use client'

import { useState } from 'react'
import PropTypes from 'prop-types'
import { Dialog } from 'primereact/dialog'
import { InputText } from 'primereact/inputtext'
import { Button } from 'primereact/button'
import SaveIcon from '@mui/icons-material/Save'
import CloseIcon from '@mui/icons-material/Close'

const SaveFilterModal = ({
    visible = false,
    onHide,
    onSave,
    currentFilters = {},
    isLoading = false,
    stylesPage = {}
}) => {
    const [filterName, setFilterName] = useState('')

    const handleSave = async () => {
        if (!filterName.trim()) {
            return
        }
        
        if (onSave) {
            await onSave(filterName.trim())
        }
        
        // Limpiar el nombre después de guardar
        setFilterName('')
    }

    const handleCancel = () => {
        setFilterName('')
        if (onHide) {
            onHide()
        }
    }

    // Función para formatear el nombre del campo
    const getFieldDisplayName = (key) => {
        const fieldNames = {
            idCaso: 'ID Caso',
            usuario: 'Usuario', 
            ficha: 'Ficha',
            escalado: 'Ticket Escalado',
            centroFormacion: 'Centro de Formación',
            agente: 'Agente',
            descripcion: 'Descripción',
            nota: 'Texto en Nota',
            fechaInicial: 'Fecha Inicial',
            fechaFinal: 'Fecha Final',
            tipoCaso: 'Tipo de Caso',
            herramienta: 'Herramienta',
            estado: 'Estado Actual',
            algunEstado: 'Estado en Algún Momento'
        }
        
        return fieldNames[key] || key
    }

    // Función para formatear el valor del filtro para mostrar
    const formatFilterValue = (value) => {
        if (!value) return null
        
        if (Array.isArray(value)) {
            return value.length > 0 ? value.join(', ') : null
        } else if (value instanceof Date) {
            return value.toLocaleDateString('es-CO')
        } else if (typeof value === 'object') {
            return value.label || value.name || JSON.stringify(value)
        }
        
        return String(value)
    }

    // Obtener filtros activos para mostrar en el preview
    const activeFilters = Object.entries(currentFilters).filter(([key, value]) => {
        if (!value) return false
        if (Array.isArray(value) && value.length === 0) return false
        if (typeof value === 'string' && value.trim() === '') return false
        return true
    })

    const footer = (
        <div className={stylesPage.dialogFooter || 'dialog-footer'}>
            <Button
                label="Cancelar"
                onClick={handleCancel}
                disabled={isLoading}
                className={`${stylesPage.btnFilter || 'btn-secondary'} btn-cancel`}
                outlined
            >
                <CloseIcon style={{ marginRight: '8px', fontSize: '18px' }} />
            </Button>
            <Button
                label="Guardar"
                onClick={handleSave}
                loading={isLoading}
                disabled={!filterName.trim()}
                className={stylesPage.btnFilter || 'btn-primary'}
            >
                <SaveIcon style={{ marginRight: '8px', fontSize: '18px' }} />
            </Button>
        </div>
    )

    return (
        <Dialog
            visible={visible}
            onHide={handleCancel}
            header="Guardar Filtro"
            style={{ width: '500px' }}
            footer={footer}
            draggable={false}
            resizable={false}
        >
            <div className={stylesPage.saveFilterContent || 'save-filter-content'}>
                {/* Input para el nombre del filtro */}
                <div className={stylesPage.filterGroup || 'filter-group'}>
                    <label htmlFor="filterName" style={{ 
                        display: 'block', 
                        marginBottom: '0.5rem',
                        fontWeight: '600',
                        color: 'var(--text-color-secondary)'
                    }}>
                        Nombre del Filtro *
                    </label>
                    <InputText
                        id="filterName"
                        value={filterName}
                        onChange={(e) => setFilterName(e.target.value)}
                        placeholder="Ingrese un nombre descriptivo para el filtro"
                        style={{ width: '100%' }}
                        disabled={isLoading}
                        maxLength={100}
                        autoFocus
                    />
                </div>
                
                {/* Preview de los filtros que se van a guardar */}
                {activeFilters.length > 0 && (
                    <div style={{ 
                        marginTop: '1.5rem',
                        backgroundColor: '#f8f9fa', 
                        padding: '15px', 
                        borderRadius: '6px',
                        border: '1px solid #dee2e6' 
                    }}>
                        <h4 style={{ 
                            margin: '0 0 15px 0', 
                            color: 'var(--text-color-secondary)', 
                            fontSize: '14px',
                            fontWeight: '600'
                        }}>
                            Filtros que se guardarán:
                        </h4>
                        <div className={stylesPage.filterPreviewList || 'filter-preview-list'}>
                            {activeFilters.map(([key, value]) => {
                                const displayValue = formatFilterValue(value)
                                if (!displayValue) return null
                                
                                return (
                                    <div 
                                        key={key} 
                                        className={stylesPage.filterPreviewItem || 'filter-preview-item'}
                                        style={{ 
                                            fontSize: '12px', 
                                            lineHeight: '1.4',
                                            marginBottom: '8px',
                                            paddingBottom: '8px',
                                            borderBottom: '1px solid #e9ecef'
                                        }}
                                    >
                                        <strong style={{ 
                                            color: 'var(--text-color-secondary)',
                                            marginRight: '8px'
                                        }}>
                                            {getFieldDisplayName(key)}:
                                        </strong> 
                                        <span style={{ color: 'var(--text-color)' }}>
                                            {displayValue}
                                        </span>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                )}

                {/* Mensaje si no hay filtros activos */}
                {activeFilters.length === 0 && (
                    <div style={{
                        marginTop: '1.5rem',
                        padding: '15px',
                        backgroundColor: '#fff3cd',
                        border: '1px solid #ffeaa7',
                        borderRadius: '6px',
                        color: '#856404'
                    }}>
                        <p style={{ margin: 0, fontSize: '14px' }}>
                            No hay filtros activos para guardar. Configure algunos filtros antes de guardar.
                        </p>
                    </div>
                )}
            </div>
        </Dialog>
    )
}

SaveFilterModal.propTypes = {
    visible: PropTypes.bool,
    onHide: PropTypes.func,
    onSave: PropTypes.func,
    currentFilters: PropTypes.object,
    isLoading: PropTypes.bool,
    stylesPage: PropTypes.object,
}

export default SaveFilterModal