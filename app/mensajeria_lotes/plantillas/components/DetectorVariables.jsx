'use client'

import PropTypes from 'prop-types'
import stylesMainForm from '@/components/shared/mainForm/mainform.module.css'


const DetectorVariables = ({ placeholders = [], className = '' }) => {
    if (!placeholders || placeholders.length === 0) {
        return null
    }

    return (
        <section className={className}>
            <div className={stylesMainForm.sectionInputs}>
                <div className={stylesMainForm.field}>
                    <label className={stylesMainForm.label}>
                        Variables detectadas:
                    </label>
                    <div style={{ 
                        display: 'flex', 
                        flexWrap: 'wrap', 
                        gap: '0.5rem', 
                        marginBottom: '1rem',
                        marginTop: '0.5rem'
                    }}>
                        {placeholders.map((placeholder, index) => (
                            <span
                                key={index}
                                style={{
                                    backgroundColor: '#e3f2fd',
                                    color: '#1565c0',
                                    padding: '0.25rem 0.5rem',
                                    borderRadius: '0.25rem',
                                    fontSize: '0.8rem',
                                    fontFamily: 'Consolas, Monaco, "Courier New", monospace',
                                    fontWeight: '500',
                                    border: '1px solid #90caf9'
                                }}
                                title={`Variable: ${placeholder}`}
                            >
                                {placeholder}
                            </span>
                        ))}
                    </div>
                    
                    <div style={{
                        padding: '1rem',
                        backgroundColor: '#f8f9fa',
                        borderRadius: '0.5rem',
                        border: '1px solid #dee2e6'
                    }}>
                        <h4 style={{ 
                            margin: '0 0 0.5rem 0', 
                            color: '#495057', 
                            fontSize: '0.875rem',
                            fontWeight: '600'
                        }}>
                            📝 Variables disponibles:
                        </h4>
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                            gap: '0.5rem',
                            marginBottom: '0.75rem'
                        }}>
                            <div>
                                <strong>Personales:</strong><br />
                                <code>{'{{nombre}}'}</code>, <code>{'{{email}}'}</code>, <code>{'{{centro}}'}</code>
                            </div>
                            <div>
                                <strong>Empresa:</strong><br />
                                <code>{'{{nombre_empresa}}'}</code>, <code>{'{{direccion}}'}</code>, <code>{'{{telefono}}'}</code>
                            </div>
                            <div>
                                <strong>Contenido:</strong><br />
                                <code>{'{{titulo}}'}</code>, <code>{'{{mensaje_principal}}'}</code>
                            </div>
                            <div>
                                <strong>Enlaces:</strong><br />
                                <code>{'{{enlace_accion}}'}</code>, <code>{'{{texto_boton}}'}</code>
                            </div>
                        </div>
                        <p style={{ 
                            margin: 0, 
                            color: '#6c757d', 
                            fontSize: '0.875rem',
                            fontStyle: 'italic'
                        }}>
                            <strong>Nota:</strong> Las variables serán reemplazadas automáticamente con los datos 
                            del archivo CSV durante el envío masivo. Puedes crear variables personalizadas 
                            usando el formato <code>{'{{mi_variable}}'}</code>.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    )
}

DetectorVariables.propTypes = {
    placeholders: PropTypes.array,
    className: PropTypes.string
}

export default DetectorVariables