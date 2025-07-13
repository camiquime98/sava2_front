'use client'

import { useState, useEffect, useContext} from 'react'
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { InputText } from 'primereact/inputtext'
import PropTypes from 'prop-types'
import { cleanHtmlForPreview } from '../utils/plantillasUtils'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import styles from '../styles/plantillas.module.css'
import { FilterMatchMode } from 'primereact/api'
import Swal from 'sweetalert2'
import AppContext from '@/context/appContext'
// Material UI Icons
import AddIcon from '@mui/icons-material/Add'
import VisibilityIcon from '@mui/icons-material/Visibility'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'


const ListaPlantillas = ({
   
    userInfo,
    showToast,
    onCrear,
    onEditar,
    onVisualizar,
    
}) => {
    const { showLoader } = useContext(AppContext.Context)
    // Estados
    const [plantillas, setPlantillas] = useState([])
    

    // Cargar plantillas
    const loadPlantillas = async (pagina = 1) => {
    
        try {
            const { data, status, message } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/mensajeria-masiva/plantillas/listarPlantillas`,
                method: 'POST',
                body: {
                    pagina,
                    usuario_id: userInfo.id,
                }
            })

            if (status === 'error') {
                showToast('error', 'Error', message)
                return
            }

            setPlantillas(data.plantillas || [])
        } catch (error) {
            console.error('Error cargando plantillas:', error)
            showToast('error', 'Error', 'No se pudieron cargar las plantillas')
        } finally {
            showLoader(false)
        }
    }

    // Efectos
    useEffect(() => {
        showLoader(true)
        loadPlantillas(1)

    }, [userInfo.id])
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS }
    })
    
    const contenidoBodyTemplate = (rowData) => {
        const textoLimpio = cleanHtmlForPreview(rowData.textoPlantilla)
        return (
            <div className={styles.contenidoContainer}>
                <div className={styles.contenidoTexto}>
                    {textoLimpio}
                </div>
            </div>
        )
    }
    
    const setGlobalFilterValue = (value) => {
        setFilters({
            ...filters,
            global: {
                value: value,
                matchMode: FilterMatchMode.CONTAINS
            }
        })
    }

    const header = () => {
        return (
            <div>
                <div className={styles.tableHeaderContainer}>
                    <div className={styles.tableHeaderContent}>
                        <div className={styles.titleSection}>
                            <h3 className={styles.tableTitle}>Plantillas de Email</h3>
                        </div>
                        <div className={styles.headerActions}>
                            <button
                                onClick={onCrear}
                                className={`${styles.button} ${styles.buttonPrimary}`}
                            >
                                <AddIcon style={{ fontSize: '18px', marginRight: '0.5rem' }} />
                                Nueva Plantilla
                            </button>
                        </div>
                    </div>
                </div>
                <div className="table-header" style={{ marginTop: '1rem' }}>
                    <InputText 
                        type="search" 
                        onChange={(event) => setGlobalFilterValue(event.target.value)} 
                        placeholder="Buscar..." 
                    />
                </div>
            </div>
        )
    }

    // Eliminar plantilla
    const handleEliminarPlantilla = (corr_id, nombrePlantilla) => {
        Swal.fire({
            title: '¿Está seguro?',
            text: `Se eliminará la plantilla "${nombrePlantilla || 'Sin nombre'}"`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: 'var(--text-color-secondary)',
            cancelButtonColor: 'var(--border-color-secondary)',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'No, cancelar',
            reverseButtons: true
        }).then((result) => {
            if (result.isConfirmed) {
                const eliminarPlantilla = async () => {
                    try {
                        const { status, message } = await ConsumerAPI({
                            url: `${process.env.NEXT_PUBLIC_API_URL}/mensajeria-masiva/plantillas/eliminar_plantilla/${corr_id}`,
                            method: 'DELETE',
                            body: {
                                usuario_id: userInfo.id
                            }
                        })

                        if (status === 'error') {
                            Swal.fire({
                                title: 'Error',
                                text: message,
                                icon: 'error',
                                confirmButtonColor: '#dc3545'
                            })
                            return
                        }

                        Swal.fire({
                            title: '¡Eliminado!',
                            text: 'La plantilla ha sido eliminada exitosamente.',
                            icon: 'success',
                            confirmButtonColor: '#28a745'
                        })
                        loadPlantillas(1)
                    } catch (error) {
                        console.error('Error eliminando plantilla:', error)
                        Swal.fire({
                            title: 'Error',
                            text: 'No se pudo eliminar la plantilla',
                            icon: 'error',
                            confirmButtonColor: '#dc3545'
                        })
                    }
                }
                eliminarPlantilla()
            }
        })
    }

    // Templates para las columnas
    const actionBodyTemplate = (rowData) => {
        return (
            <div className={styles.actionButtons}>
                <button
                    onClick={() => onVisualizar(rowData)}
                    className={`${styles.actionButton} ${styles.actionButtonView}`}
                    title="Ver plantilla"
                >
                    <VisibilityIcon style={{ fontSize: '16px' }} />
                </button>
                <button
                    onClick={() => onEditar(rowData)}
                    className={`${styles.actionButton} ${styles.actionButtonEdit}`}
                    title="Editar plantilla"
                >
                    <EditIcon style={{ fontSize: '16px' }} />
                </button>
                <button
                    onClick={() => handleEliminarPlantilla(rowData.corr_id, rowData.nombrePlantilla)}
                    className={`${styles.actionButton} ${styles.actionButtonDelete}`}
                    title="Eliminar plantilla"
                >
                    <DeleteIcon style={{ fontSize: '16px' }} />
                </button>
            </div>
        )
    }

    return (
        <>
            {/* Module Description */}
            
            <div className={styles.moduleDescription}>
                <h1 className={styles.moduleTitle}>Gestión de Plantillas de Email</h1>
                <p className={styles.moduleInfo}>
                    Este módulo permite crear, editar y gestionar plantillas de correo electrónico para campañas de mensajería masiva.
                    Las plantillas son fundamentales para mantener consistencia en las comunicaciones y agilizar el proceso de envío.
                </p>
                <p className={styles.moduleInfoHighlight}>
                    Utiliza variables dinámicas como <strong>{'{{nombre}}'}</strong>, <strong>{'{{email}}'}</strong>, <strong>{'{{centro}}'}</strong>
                    que serán reemplazadas automáticamente con los datos del archivo CSV durante el envío.
                </p>
            </div>

            {/* DataTable */}
            <div className={styles.content}>
                <div className="dataTableCustom">
                    <DataTable 
                        value={plantillas} 
                        tableStyle={{ width: '100%' }} 
                        paginator 
                        rows={10} 
                        dataKey="corr_id" 
                        header={header()} 
                        filters={filters}
                        emptyMessage="No hay plantillas encontradas"
                    >
                        <Column 
                            field="corr_id" 
                            header="ID" 
                        />
                        <Column 
                            field="nombrePlantilla" 
                            header="Nombre" 
                        />
                        <Column 
                            field="textoPlantilla" 
                            header="Contenido" 
                            body={contenidoBodyTemplate} 
                        />
                        <Column 
                            header="Acciones" 
                            body={actionBodyTemplate} 
                        />
                    </DataTable>
                </div>
            </div>

            {/* Support Info */}
            <div className={styles.moduleDescription}>
                <h3>Información adicional</h3>
                <ul>
                    <li>Las plantillas creadas estarán disponibles para todas las campañas de mensajería masiva.</li>
                    <li>Puede editar HTML directamente para personalizar completamente el diseño.</li>
                    <li>Las variables se reemplazan automáticamente al procesar el archivo CSV.</li>
                    <li>Use las plantillas predefinidas como punto de partida para diseños profesionales.</li>
                </ul>
            </div>
        </>
    )
}

ListaPlantillas.propTypes = {
    userInfo: PropTypes.object.isRequired,
    showToast: PropTypes.func.isRequired,
    onCrear: PropTypes.func.isRequired,
    onEditar: PropTypes.func.isRequired,
    onVisualizar: PropTypes.func.isRequired
}

export default ListaPlantillas