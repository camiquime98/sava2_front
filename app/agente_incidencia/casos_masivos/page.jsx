'use client'

import { useContext, useEffect, useState, useRef } from 'react'
import PropTypes from 'prop-types'
import AppContext from '@/context/appContext'
import SaveRoute from '@/components/protectedRoute/saveRoute'
import stylesPage from './stylesPage.module.css'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import { Toast } from 'primereact/toast'
import { useRouter } from 'next/navigation'
import { Button } from 'primereact/button'
import FileDownloadIcon from '@mui/icons-material/FileDownload'

// Importar los componentes
import CasosMasivosHeader from '@/components/shared/incidentAgent/casosMasivos/CasosMasivosHeader'
import CasosMasivosTable from '@/components/shared/incidentAgent/casosMasivos/CasosMasivosTable'
import CasoMasivoFormModal from '@/components/shared/incidentAgent/casosMasivos/CasoMasivoFormModal'
import GenerateCSV from '@/components/shared/generateCSV/genertateCSV'

const CasosMasivosPage = ({
    infoPage = {
        title: 'Incidencias LMS | Casos Masivos',
        route: '/agente_incidencia/casos_masivos',
        role: 'AGENTE INCIDENCIAS LMS'
    }
}) => {
    const toast = useRef(null)
    const router = useRouter()

    //* context
    const { changeTitle, showNavbar, changeUserInfo, appState, showLoader } = useContext(AppContext.Context)
    const { userInfo } = appState

    //* states principales
    const [casosMasivos, setCasosMasivos] = useState([])
    const [isLoadingCasos, setIsLoadingCasos] = useState(false)
    const [isLoadingMasterData, setIsLoadingMasterData] = useState(false)
    const [lastUpdate, setLastUpdate] = useState(null)

    //* states para modales
    const [showFormModal, setShowFormModal] = useState(false)

    //* states para datos maestros
    const [masterData, setMasterData] = useState({
        categorias: [],
        tiposNota: [],
        estados: []
    })

    //* effects
    useEffect(() => {
        const initializePage = async () => {
            showLoader(true)
            window.innerWidth <= 1380 ? showNavbar(false) : showNavbar(true)
            changeTitle(infoPage.title)
            SaveRoute({
                routeInfo: infoPage.route,
                title: infoPage.title,
                role: infoPage.role
            })
            changeUserInfo({
                ...userInfo,
                role: infoPage.role
            })

            // Cargar datos iniciales
            await Promise.all([
                loadMasterData(),
                loadCasosMasivos()
            ])
            
            showLoader(false)
        }

        initializePage()
    }, [])

    //* Cargar datos maestros
    const loadMasterData = async () => {
        setIsLoadingMasterData(true)
        try {
            const response = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/casos-masivos/datos-maestros`,
                method: 'GET'
            })

            if (response.status === 'success') {
                setMasterData({
                    categorias: response.data.categorias || [],
                    tiposNota: response.data.tipos_nota || [],
                    estados: response.data.estados || []
                })
            } else {
                throw new Error('Error cargando datos maestros')
            }
        } catch (error) {
            console.error('Error cargando datos maestros:', error)
            toast.current?.show({
                severity: 'error',
                summary: 'Error',
                detail: 'Error cargando datos del sistema',
                life: 5000
            })
        } finally {
            setIsLoadingMasterData(false)
        }
    }

    //* Cargar casos masivos
    const loadCasosMasivos = async () => {
        setIsLoadingCasos(true)
        try {
            const response = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/casos-masivos`,
                method: 'GET'
            })

            if (response.status === 'success') {
                const casosMasivosData = response.data || []
                setCasosMasivos(casosMasivosData)
                setLastUpdate(new Date())
            } else {
                throw new Error('Error cargando casos masivos')
            }
        } catch (error) {
            console.error('Error cargando casos masivos:', error)
            toast.current?.show({
                severity: 'error',
                summary: 'Error',
                detail: 'Error cargando casos masivos',
                life: 5000
            })
        } finally {
            setIsLoadingCasos(false)
        }
    }

    //* Crear nuevo caso masivo
    const handleCreateCasoMasivo = async (formData) => {
        try {
            const response = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/casos-masivos`,
                method: 'POST',
                data: formData,
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            })

            if (response.status === 'success') {
                toast.current?.show({
                    severity: 'success',
                    summary: 'Éxito',
                    detail: 'Caso masivo creado exitosamente',
                    life: 5000
                })
                
                // Cerrar modal y recargar datos
                setShowFormModal(false)
                await loadCasosMasivos()
            } else {
                throw new Error(response.message || 'Error creando caso masivo')
            }
        } catch (error) {
            console.error('Error creando caso masivo:', error)
            toast.current?.show({
                severity: 'error',
                summary: 'Error',
                detail: error.message || 'Error creando caso masivo',
                life: 5000
            })
        }
    }

    //* Actualizar estado de caso masivo
    const handleUpdateEstado = async (casoId, nuevoEstadoId) => {
        try {
            const response = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/casos-masivos/${casoId}/estado`,
                method: 'PUT',
                data: { estado_id: nuevoEstadoId }
            })

            if (response.status === 'success') {
                toast.current?.show({
                    severity: 'success',
                    summary: 'Éxito',
                    detail: 'Estado actualizado exitosamente',
                    life: 3000
                })
                
                await loadCasosMasivos()
            } else {
                throw new Error(response.message || 'Error actualizando estado')
            }
        } catch (error) {
            console.error('Error actualizando estado:', error)
            toast.current?.show({
                severity: 'error',
                summary: 'Error',
                detail: error.message || 'Error actualizando estado',
                life: 5000
            })
        }
    }

    //* Eliminar caso masivo
    const handleDeleteCasoMasivo = async (casoId) => {
        try {
            const response = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/casos-masivos/${casoId}`,
                method: 'DELETE'
            })

            if (response.status === 'success') {
                toast.current?.show({
                    severity: 'success',
                    summary: 'Éxito',
                    detail: 'Caso masivo eliminado exitosamente',
                    life: 3000
                })
                
                await loadCasosMasivos()
            } else {
                throw new Error(response.message || 'Error eliminando caso masivo')
            }
        } catch (error) {
            console.error('Error eliminando caso masivo:', error)
            toast.current?.show({
                severity: 'error',
                summary: 'Error',
                detail: error.message || 'Error eliminando caso masivo',
                life: 5000
            })
        }
    }

    //* Abrir modal para generar nota
    const handleOpenGenerarNota = (casoMasivo) => {
        // Redirigir al caso hijo si existe
        if (casoMasivo && casoMasivo.caso_hijo_id) {
            router.push(`/agente_incidencia/${casoMasivo.caso_hijo_id}`)
        } else {
            toast.current?.show({
                severity: 'warn',   
                summary: 'Advertencia',
                detail: 'No se encontró el caso hijo asociado para redirigir.',
                life: 3000
            })
        }
    }

    //* Refrescar datos
    const handleRefresh = async () => {
        await loadCasosMasivos()
    }

    const casosMasivosMapped = casosMasivos.map(caso => ({
        'ID': caso.cm_id,
        'TÍTULO': caso.cm_titulo,
        'FECHA_CREACIÓN': caso.cm_fecha_creacion,
        'CATEGORÍA': caso.herramienta?.nombre || 'Sin categoría',
        'ESTADO': caso.estado?.nombre || 'N/A',
        'DESCRIPCIÓN': caso.cm_nota || 'Sin descripción',
        'USUARIO_CREADOR': caso.usuario?.nombre_completo || 'Usuario desconocido',
        'TIPO_NOTA': caso.tipo_nota?.nombre || 'Sin tipo',
        'ARCHIVOS_COUNT': caso.archivos?.length || 0
    }))

    const handleExportCSV = () => {
        GenerateCSV({
            data: casosMasivosMapped,
            fileName: 'casos'
        })
    }

    return (
        <div className={stylesPage.pageContainer}>
            <Toast ref={toast} />
            
            {/* Header con botones de acción */}
            <CasosMasivosHeader
                onCreateNew={() => setShowFormModal(true)}
                onRefresh={handleRefresh}
                isLoading={isLoadingCasos}
                lastUpdate={lastUpdate}
                totalCasos={casosMasivos.length}
            />

            {/* Botón para exportar CSV */}
            <div style={{ margin: '1rem 0' }}>
                <Button 
                    label="Exportar a CSV"
                    icon={<FileDownloadIcon style={{ fontSize: 18, marginRight: 6 }} />}
                    onClick={handleExportCSV}
                    className={stylesPage.btnExport}
                    disabled={isLoadingCasos || casosMasivos.length === 0}
                />
            </div>

            {/* Tabla de casos masivos */}
            <CasosMasivosTable
                casosMasivos={casosMasivos}
                isLoading={isLoadingCasos}
                onGenerarNota={handleOpenGenerarNota}
                onUpdateEstado={handleUpdateEstado}
                onDelete={handleDeleteCasoMasivo}
                masterData={masterData}
            />

            {/* Modal para crear caso masivo */}
            <CasoMasivoFormModal
                show={showFormModal}
                onHide={() => setShowFormModal(false)}
                onSubmit={handleCreateCasoMasivo}
                masterData={masterData}
                isLoading={isLoadingMasterData}
            />
        </div>
    )
}

CasosMasivosPage.propTypes = {
    infoPage: PropTypes.shape({
        title: PropTypes.string,
        route: PropTypes.string,
        role: PropTypes.string
    })
}

export default CasosMasivosPage