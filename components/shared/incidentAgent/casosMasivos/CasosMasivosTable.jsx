import React, { useState} from 'react'
import PropTypes from 'prop-types'
import styles from './CasosMasivosTable.module.css'

// PrimeReact components
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { Button } from 'primereact/button'
import { Tooltip } from 'primereact/tooltip'
// MUI Icons
import NoteAddIcon from '@mui/icons-material/NoteAdd'
import GetAppIcon from '@mui/icons-material/GetApp'
import DescriptionIcon from '@mui/icons-material/Description'

const CasosMasivosTable = ({
    casosMasivos = [],
    isLoading = false,
    onGenerarNota,
}) => {
    const [expandedRows, setExpandedRows] = useState({})

    // Plantilla para el ID
    const idTemplate = (rowData) => {
        return (
            <div className={styles.idCell}>
                <span className={styles.idNumber}>#{rowData.cm_id}</span>
            </div>
        )
    }

    // Plantilla para el título
    const tituloTemplate = (rowData) => {
        return (
            <div className={styles.tituloCell}>
                <span className={styles.tituloText} title={rowData.cm_titulo}>
                    {rowData.cm_titulo}
                </span>
            </div>
        )
    }

    // Plantilla para la fecha de creación
    const fechaTemplate = (rowData) => {
        const fecha = new Date(rowData.cm_fecha_creacion)
        return (
            <div className={styles.fechaCell}>
                <span>{fecha.toLocaleDateString('es-CO')}</span>
                <small>{fecha.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}</small>
            </div>
        )
    }

    // Plantilla para la categoría/herramienta
    const categoriaTemplate = (rowData) => {
        return (
            <div className={styles.categoriaCell}>
                {rowData.herramienta && rowData.herramienta.nombre ? (
                    <span className={styles.tituloText} title={rowData.cm_titulo}>
                        {rowData.herramienta.nombre}
                    </span>
                ) : (
                    <span className={styles.categoriaSinCategoria}>Sin categoría</span>
                )}
            </div>
        )
    }

    // Plantilla para el estado (usando color del backend)
    const estadoTemplate = (rowData) => {
        const estado = rowData.estado?.nombre || rowData.eca_nombre || rowData.CASO_ESTADO || ''
        const color = rowData.estado?.color || '#000000'
        
        if (!estado) return 'N/A'
        
        return (
            <span 
                className={styles.estadoBadge}
                style={{ backgroundColor: color }}
            >
                {estado}
            </span>
        )
    }

    // Plantilla para la descripción
    const descripcionTemplate = (rowData) => {
        const descripcionCorta = rowData.cm_nota?.length > 100 
            ? rowData.cm_nota.substring(0, 100) + '...'
            : rowData.cm_nota || 'Sin descripción'

        return (
            <div className={styles.descripcionCell}>
                <div 
                    className={styles.descripcionText}
                    title={rowData.cm_nota}
                    dangerouslySetInnerHTML={{ __html: descripcionCorta }}
                />
            </div>
        )
    }

    // Plantilla para archivos adjuntos
    const archivosTemplate = (rowData) => {
        if (!rowData.archivos || rowData.archivos.length === 0) {
            return <span className={styles.noFiles}>Sin archivos</span>
        }

        return (
            <div className={styles.archivosCell}>
                {rowData.archivos.map((archivo, index) => (
                    <div key={archivo.id || index} className={styles.archivoItem}>
                        <a
                            href={`${process.env.NEXT_PUBLIC_API_URL}/storage/${archivo.ruta}`}
                            target='_blank'
                            rel='noopener noreferrer'
                            className={styles.archivoLink}
                            title='Descargar archivo'
                        >
                            <DescriptionIcon className={styles.fileIcon} />
                            <span className={styles.fileName}>{archivo.ruta.split('/').pop()}</span>
                            <GetAppIcon className={styles.downloadIcon} />
                        </a>
                        <div className={styles.fechaArchivo}>
                            <small>{archivo.fecha_subida}</small>
                        </div>
                    </div>
                ))}
            </div>
        )
    }

    // Plantilla para acciones
    const accionesTemplate = (rowData) => {
        const handleGenerarNota = () => {
            onGenerarNota(rowData)
        }

        

        return (
            <div className={styles.accionesCell}>
                <Tooltip target=".generar-nota-btn" content="Generar nota en caso" position="top" />
                <Button
                    icon={<NoteAddIcon />}
                    className={`${styles.actionBtn} ${styles.generateBtn} generar-nota-btn`}
                    onClick={handleGenerarNota}
                    size="small"
                />
            </div>
        )
    }

    // Template para expansion de filas (detalles adicionales)
    const rowExpansionTemplate = (data) => {
        return (
            <div className={styles.expandedContent}>
                <div className={styles.expandedSection}>
                    <h4>Descripción completa</h4>
                    <div 
                        className={styles.fullDescription}
                        dangerouslySetInnerHTML={{ __html: (data.cm_nota || 'Sin descripción').replace(/"/g, '&quot;') }}
                    />
                </div>
                
                {data.archivos && data.archivos.length > 0 && (
                    <div className={styles.expandedSection}>
                        <h4>Archivos adjuntos ({data.archivos.length})</h4>
                        <div className={styles.archivosExpanded}>
                            {data.archivos.map((archivo, index) => (
                                <div key={archivo.id || index} className={styles.archivoExpandedItem}>
                                    {archivo.es_imagen ? (
                                        <div className={styles.imagenExpandedPreview}>
                                            <img 
                                                src={`${process.env.NEXT_PUBLIC_API_URL}/storage/${archivo.ruta}`}
                                                alt={archivo.nombre_original}
                                                className={styles.imagenExpandedThumbnail}
                                                onClick={() => window.open(`${process.env.NEXT_PUBLIC_API_URL}/storage/${archivo.ruta}`, '_blank')}
                                            />
                                            <span className={styles.archivoExpandedName}>{archivo.nombre_original}</span>
                                        </div>
                                    ) : (
                                        <a 
                                            href={`${process.env.NEXT_PUBLIC_API_URL}/storage/${archivo.ruta}`}
                                            target='_blank' 
                                            rel='noopener noreferrer'
                                            className={styles.archivoExpandedLink}
                                        >
                                            <DescriptionIcon className={styles.fileExpandedIcon} />
                                            <span>{archivo.nombre_original}</span>
                                            <GetAppIcon className={styles.downloadExpandedIcon} />
                                        </a>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                
                <div className={styles.expandedSection}>
                    <h4>Información del usuario</h4>
                    <p><strong>Creado por:</strong> {data.usuario.nombre_completo || 'Usuario desconocido'}</p>
                    <p><strong>Tipo de nota:</strong> {data.tipo_nota.nombre || 'Sin tipo'}</p>
                </div>
            </div>
        )
    }

    // Contenido cuando no hay datos
    if (!isLoading && (!casosMasivos || casosMasivos.length === 0)) {
        return (
            <div className={styles.emptyState}>
                <div className={styles.emptyIcon}>
                    <NoteAddIcon style={{ fontSize: '4rem', color: 'var(--text-color-primary)' }} />
                </div>
                <h3>No hay casos masivos</h3>
                <p>No se encontraron casos masivos activos en el sistema.</p>
                <p>Puede crear un nuevo caso masivo usando el botón &quot;Crear Nuevo Caso&quot;.</p>
            </div>
        )
    }

    return (
        <div className={styles.tableSection}>
            <div className={styles.tableContainer} style={{ position: 'relative' }}>
                {isLoading && (
                    <div className={styles.tableLoader}>
                        <div className={styles.tableLoaderContainer}>
                            <div className={styles.tableLoaderSpinner}>
                                <div className={`${styles.tableLoaderRing} ${styles.tableLoaderRing1}`}></div>
                                <div className={`${styles.tableLoaderRing} ${styles.tableLoaderRing2}`}></div>
                                <div className={`${styles.tableLoaderRing} ${styles.tableLoaderRing3}`}></div>
                            </div>
                            <div className={styles.tableLoaderMessage}>
                                Cargando casos masivos...
                            </div>
                        </div>
                    </div>
                )}
                <DataTable
                    value={casosMasivos}
                    className={styles.dataTable}
                    paginator
                    paginatorClassName={styles.paginatorFix}
                    rows={10}
                    rowsPerPageOptions={[5, 10, 25, 50]}
                    paginatorTemplate='FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown'
                    currentPageReportTemplate='Mostrando {first} a {last} de {totalRecords} casos masivos'
                    expandedRows={expandedRows}
                    onRowToggle={(e) => setExpandedRows(e.data)}
                    rowExpansionTemplate={rowExpansionTemplate}
                    dataKey='cm_id'
                    responsiveLayout='scroll'
                    emptyMessage='No se encontraron casos masivos'
                    loading={false}
                    stripedRows
                    showGridlines
                >
                    <Column expander={true} style={{ width: '3em' }} />
                    
                    <Column
                        field="cm_id"
                        header="ID"
                        body={idTemplate}
                        sortable
                        style={{ width: '100px' }}
                    />
                    
                    <Column
                        field="cm_titulo"
                        header="Título"
                        body={tituloTemplate}
                        sortable
                        style={{ minWidth: '200px' }}
                    />
                    
                    <Column
                        field="cm_fecha_creacion"
                        header="Fecha Creación"
                        body={fechaTemplate}
                        sortable
                        style={{ width: '150px' }}
                    />
                    
                    <Column
                        field="herramienta.nombre"
                        header="Categoría"
                        body={categoriaTemplate}
                        sortable
                        style={{ width: '150px' }}
                    />
                    
                    <Column
                        field="estado.nombre"
                        header="Estado"
                        body={estadoTemplate}
                        sortable
                        style={{ width: '120px' }}
                    />
                    
                    <Column
                        field="cm_nota"
                        header="Descripción"
                        body={descripcionTemplate}
                        style={{ minWidth: '150px' }}
                    />
                    
                    <Column
                        header="Archivos"
                        body={archivosTemplate}
                        style={{ minWidth: '150px' }}
                    />
                    
                    <Column
                        header="Acciones"
                        body={accionesTemplate}
                        style={{ width: '120px' }}
                        frozen
                        alignFrozen="right"
                    />
                </DataTable>
            </div>
        </div>
    )
}

CasosMasivosTable.propTypes = {
    casosMasivos: PropTypes.array,
    isLoading: PropTypes.bool,
    onGenerarNota: PropTypes.func.isRequired,
    onUpdateEstado: PropTypes.func.isRequired,
    onDelete: PropTypes.func.isRequired,
    masterData: PropTypes.object
}

export default CasosMasivosTable