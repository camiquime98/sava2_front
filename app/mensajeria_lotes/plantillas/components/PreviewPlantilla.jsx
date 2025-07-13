'use client'

import PropTypes from 'prop-types'
import { reemplazarVariables } from '../utils/plantillasUtils'

const PreviewPlantilla = ({ 
    contenido, 
    datos = null,
    title = 'Vista previa con datos simulados:',
    emptyMessage = 'Escriba contenido en el editor para ver la vista previa',
    maxHeight = '600px',
    className = '',
    showTitle = true
}) => {
    const contenidoProcesado = contenido ? reemplazarVariables(contenido, datos) : null

    return (
        <div className={className} style={{ padding: '1rem 0' }}>
            {showTitle && (
                <h3 style={{ 
                    marginBottom: '1rem', 
                    color: '#495057',
                    fontSize: '1.125rem',
                    fontWeight: '600'
                }}>
                    {title}
                </h3>
            )}
            
            <div style={{
                border: '1px solid #dee2e6',
                borderRadius: '0.5rem',
                padding: '1rem',
                backgroundColor: '#f8f9fa',
                maxHeight: maxHeight,
                overflow: 'auto',
                minHeight: '200px',
                position: 'relative'
            }}>
                {contenidoProcesado ? (
                    <div 
                        dangerouslySetInnerHTML={{
                            __html: contenidoProcesado
                        }}
                        style={{
                            maxWidth: '100%',
                            wordWrap: 'break-word'
                        }}
                    />
                ) : (
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        height: '200px',
                        color: '#6c757d',
                        textAlign: 'center',
                        fontSize: '0.875rem'
                    }}>
                        <div>
                            <div style={{ 
                                fontSize: '2rem', 
                                marginBottom: '0.5rem',
                                opacity: 0.5 
                            }}>
                                📧
                            </div>
                            {emptyMessage}
                        </div>
                    </div>
                )}
            </div>
            
            {contenidoProcesado && (
                <div style={{
                    marginTop: '0.75rem',
                    padding: '0.5rem 0.75rem',
                    backgroundColor: '#e8f5e8',
                    borderRadius: '0.375rem',
                    border: '1px solid #c3e6c3',
                    fontSize: '0.75rem',
                    color: '#2d5a2d'
                }}>
                    Vista previa generada con datos de ejemplo del SENA. 
                    Las variables reales serán reemplazadas al enviar la campaña.
                </div>
            )}
        </div>
    )
}

PreviewPlantilla.propTypes = {
    contenido: PropTypes.string,
    datos: PropTypes.object,
    title: PropTypes.string,
    emptyMessage: PropTypes.string,
    maxHeight: PropTypes.string,
    className: PropTypes.string,
    showTitle: PropTypes.bool
}

export default PreviewPlantilla