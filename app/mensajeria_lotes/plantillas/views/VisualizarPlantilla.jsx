'use client'

import { TabView, TabPanel } from 'primereact/tabview'
import { Button } from 'primereact/button'
import PropTypes from 'prop-types'

import PreviewPlantilla from '../components/PreviewPlantilla'
import DetectorVariables from '../components/DetectorVariables'
import { extractPlaceholders } from '../utils/plantillasUtils'
import styles from '../styles/plantillas.module.css'

// Material UI Icons
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import EditIcon from '@mui/icons-material/Edit'
import CloseIcon from '@mui/icons-material/Close'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye'
import CodeIcon from '@mui/icons-material/Code'
import LocalOfferIcon from '@mui/icons-material/LocalOffer'

const VisualizarPlantilla = ({
    plantilla,
    onVolver,
    onEditar
}) => {
    if (!plantilla) {
        return (
            <div className={styles.content}>
                <div style={{ 
                    textAlign: 'center', 
                    padding: '2rem',
                    backgroundColor: '#ffffff',
                    borderRadius: '0.5rem'
                }}>
                    <p>No se pudo cargar la plantilla para visualizar.</p>
                    <Button
                        label="Volver"
                        icon={<ArrowBackIcon />}
                        onClick={onVolver}
                        className="p-button-text"
                    />
                </div>
            </div>
        )
    }

    const placeholders = extractPlaceholders(plantilla.textoPlantilla || '')

    return (
        <div className={styles.content}>
            {/* Header */}
            <div className={styles.moduleDescription}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
                    <h1 className={styles.moduleTitle}>
                        
                        {plantilla.nombrePlantilla || 'Sin nombre'}
                    </h1>
                </div>
                <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
                    gap: '1rem',
                    padding: '1rem',
                    backgroundColor: '#f8f9fa',
                    borderRadius: '0.5rem',
                    border: '1px solid #dee2e6'
                }}>
                    <div>
                        <strong>ID:</strong> {plantilla.corr_id}
                    </div>
                    <div>
                        <strong>Variables detectadas:</strong> {placeholders.length}
                    </div>
                    <div>
                        <strong>Tamaño del HTML:</strong> {(plantilla.textoPlantilla?.length || 0).toLocaleString()} caracteres
                    </div>
                </div>
            </div>

            {/* Contenido principal */}
            <div style={{ 
                backgroundColor: '#ffffff', 
                borderRadius: '0.5rem', 
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                overflow: 'hidden'
            }}>
                <TabView className="custom-tabview">
                    <TabPanel 
                        header="Vista Previa" 
                        leftIcon={<RemoveRedEyeIcon className="tab-icon" />}
                    >
                        <PreviewPlantilla
                            contenido={plantilla.textoPlantilla}
                            title="Previsualización con datos simulados del SENA:"
                            maxHeight="70vh"
                            showTitle={true}
                        />
                    </TabPanel>

                    <TabPanel 
                        header="Código HTML" 
                        leftIcon={<CodeIcon className="tab-icon" />}
                    >
                        <div style={{ padding: '1rem 0' }}>
                            <h3 style={{ 
                                marginBottom: '1rem', 
                                color: '#495057',
                                fontSize: '1.125rem',
                                fontWeight: '600'
                            }}>
                                
                                Código fuente HTML:
                            </h3>
                            
                            <div style={{
                                border: '1px solid #dee2e6',
                                borderRadius: '0.5rem',
                                overflow: 'hidden'
                            }}>
                                {/* Header del código */}
                                <div style={{
                                    backgroundColor: '#f8f9fa',
                                    padding: '0.75rem 1rem',
                                    borderBottom: '1px solid #dee2e6',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center'
                                }}>
                                    <span style={{ 
                                        fontSize: '0.875rem', 
                                        fontWeight: '500',
                                        color: '#495057'
                                    }}>
                                        plantilla_{plantilla.corr_id}.html
                                    </span>
                                    <Button
                                        label="Copiar"
                                        icon={<ContentCopyIcon />}
                                        onClick={() => {
                                            navigator.clipboard.writeText(plantilla.textoPlantilla || '')
                                        }}
                                        className="p-button-text p-button-secondary p-button-sm"
                                    />
                                </div>
                                
                                {/* Código */}
                                <pre style={{
                                    backgroundColor: '#ffffff',
                                    padding: '1rem',
                                    margin: 0,
                                    maxHeight: '60vh',
                                    overflow: 'auto',
                                    fontSize: '0.875rem',
                                    lineHeight: '1.5',
                                    fontFamily: 'Consolas, Monaco, "Courier New", monospace',
                                    color: '#495057'
                                }}>
                                    <code>{plantilla.textoPlantilla || 'Sin contenido'}</code>
                                </pre>
                            </div>
                        </div>
                    </TabPanel>

                    <TabPanel 
                        header="Variables" 
                        leftIcon={<LocalOfferIcon className="tab-icon" />}
                    >
                        <div style={{ padding: '1rem 0' }}>
                            <h3 style={{ 
                                marginBottom: '1rem', 
                                color: '#495057',
                                fontSize: '1.125rem',
                                fontWeight: '600'
                            }}>
                                Variables encontradas en la plantilla:
                            </h3>
                            
                            {placeholders.length > 0 ? (
                                <DetectorVariables 
                                    placeholders={placeholders}
                                />
                            ) : (
                                <div style={{
                                    padding: '2rem',
                                    textAlign: 'center',
                                    color: '#6c757d',
                                    backgroundColor: '#f8f9fa',
                                    borderRadius: '0.5rem',
                                    border: '1px solid #dee2e6'
                                }}>
                                    <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🔍</div>
                                    <p style={{ margin: 0 }}>
                                        No se encontraron variables en esta plantilla.<br />
                                        Agrega variables como {'{{nombre}}'} o {'{{email}}'} para personalización automática.
                                    </p>
                                </div>
                            )}
                        </div>
                    </TabPanel>
                </TabView>

                {/* Botones de acción */}
                <div style={{
                    borderTop: '1px solid #dee2e6',
                    padding: '1.5rem',
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: '0.75rem',
                    backgroundColor: '#f8f9fa'
                }}>
                    <Button
                        label="Cerrar"
                        icon={<CloseIcon />}
                        onClick={onVolver}
                        className={`${styles.button} ${styles.buttonSecondary}`}
                    />
                    <Button
                        label="Editar Plantilla"
                        icon={<EditIcon />}
                        onClick={() => onEditar(plantilla)}
                        className={`${styles.button} ${styles.buttonPrimary}`}
                    />
                </div>
            </div>

            {/* Información adicional */}
            <div className={styles.supportInfo}>
                <h3>Estadísticas de la plantilla</h3>
                <div className={styles.statsGrid}>
                    <div className={styles.statsCard}>
                        <div className={styles.statsValue}>
                            {placeholders.length}
                        </div>
                        <div className={styles.statsLabel}>
                            Variables dinámicas
                        </div>
                    </div>
                    <div className={styles.statsCard}>
                        <div className={styles.statsValue}>
                            {(plantilla.textoPlantilla?.match(/<[^>]+>/g) || []).length}
                        </div>
                        <div className={styles.statsLabel}>
                            Elementos HTML
                        </div>
                    </div>
                    <div className={styles.statsCard}>
                        <div className={styles.statsValue}>
                            {Math.round((plantilla.textoPlantilla?.length || 0) / 1024 * 10) / 10}KB
                        </div>
                        <div className={styles.statsLabel}>
                            Tamaño estimado
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

VisualizarPlantilla.propTypes = {
    plantilla: PropTypes.object,
    onVolver: PropTypes.func.isRequired,
    onEditar: PropTypes.func.isRequired
}

export default VisualizarPlantilla