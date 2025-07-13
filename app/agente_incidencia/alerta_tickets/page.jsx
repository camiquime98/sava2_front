'use client'

import { useContext, useEffect, useState, useRef } from 'react'
import PropTypes from 'prop-types'
import AppContext from '@/context/appContext'
import SaveRoute from '@/components/protectedRoute/saveRoute'
import stylesPage from './stylesPage.module.css'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import { Toast } from 'primereact/toast'
import Divider from '@mui/material/Divider'

// Importar los componentes
import ProveedorCasosTabs from '@/components/shared/incidentAgent/alerta_Tickets/ProveedorCasosTabs'
import ProveedorCasosTable from '@/components/shared/incidentAgent/alerta_Tickets/ProveedorCasosTable'

// Iconos MUI
import AssessmentIcon from '@mui/icons-material/Assessment'
import RefreshIcon from '@mui/icons-material/Refresh'

const AlertaTicketsPage = ({
    infoPage = {
        title: 'Incidencias LMS | Alerta de Tickets',
        route: '/agente_incidencia/alerta_tickets',
        role: 'AGENTE INCIDENCIAS LMS'
    }
}) => {
    const toast = useRef(null)

    //* context
    const { changeTitle, showNavbar, changeUserInfo, appState, showLoader } = useContext(AppContext.Context)
    const { userInfo } = appState

    //* states
    const [activeTab, setActiveTab] = useState('desatendidos')
    const [casos, setCasos] = useState([])
    const [casosCount, setCasosCount] = useState({})
    const [isLoadingCasos, setIsLoadingCasos] = useState(false)
    const [isLoadingCounts, setIsLoadingCounts] = useState(false)
    const [lastUpdate, setLastUpdate] = useState(null)
    const [totalCasos, setTotalCasos] = useState(0)

    // Función para mapear los datos del API a la estructura esperada por el componente
    const mapCasosData = (apiData, tabType) => {
        if (!Array.isArray(apiData)) {
            console.warn('Los datos del API no son un array:', apiData)
            return []
        }
        
        return apiData.map(caso => {
            // Mapeo base común para todos los tipos de tabs
            const mappedCaso = {
                // Datos del agente
                AGENTE_NOMBRE: caso.usr_nombre || caso.AGENTE_NOMBRE || '',
                AGENTE_APELLIDO: caso.usr_apellido || caso.AGENTE_APELLIDO || '',
                
                // Datos del caso
                CASO_ID: caso.sop_id || caso.CASO_ID || '',
                CASO_ESTADO: caso.eca_nombre || caso.CASO_ESTADO || '',
                CASO_FECHA_RADICACION: caso.sop_fecha || caso.CASO_FECHA_RADICACION || '',
                
                // Datos del ticket/proveedor
                TICKET_PROVEEDOR: caso.sop_ticket_proveedor || caso.TICKET_PROVEEDOR || '',
                TICKET_ESTADO: caso.eti_estado || caso.TICKET_ESTADO || '',
                FECHA_SOLUCION_GLPI: caso.fecha_solucion_glpi || caso.FECHA_SOLUCION_GLPI || '',
                
                // Última nota (específico para desatendidos)
                ULTIMA_NOTA_FECHA: caso.fechaUltimaNota || caso.ULTIMA_NOTA_FECHA || '',
                
                // Datos específicos para curricular
                SEMILLA_CASO_ID: caso.sem_casos_scs_id || caso.SEMILLA_CASO_ID || '',
                SEMILLA_ESTADO: caso.ses_descripcion || caso.SEMILLA_ESTADO || '',
                
                // Mantener campos originales por compatibilidad
                ...caso
            }
            
            return mappedCaso
        })
    }

    // Calcular totales de casos
    const calculateTotalCasos = (counts) => {
        
        return counts.total_general
    }

    //* effects
    useEffect(() => {
        const initializePage = async () => {
            showLoader(true)
            try {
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

                // Cargar conteos y casos iniciales en paralelo
                await Promise.all([
                    loadCasosCount(),
                    loadCasos('desatendidos')
                ])

                setLastUpdate(new Date())
                
                toast.current?.show({
                    severity: 'success',
                    summary: 'Sistema cargado',
                    detail: 'Alerta de tickets actualizada correctamente',
                    life: 3000
                })
            } catch (error) {
                console.error('Error inicializando página:', error)
                toast.current?.show({
                    severity: 'error',
                    summary: 'Error de inicialización',
                    detail: 'Error cargando la página de alerta tickets',
                    life: 5000
                })
            } finally {
                showLoader(false)
            }
        }

        initializePage()
    }, [])

    // Cargar casos cuando cambia la pestaña activa
    useEffect(() => {
        if (activeTab) {
            loadCasos(activeTab)
        }
    }, [activeTab])

    // Actualizar total cuando cambian los conteos
    useEffect(() => {
        setTotalCasos(calculateTotalCasos(casosCount))
    }, [casosCount])

    //* methods

    // Cargar conteos de todos los tipos de casos
    const loadCasosCount = async () => {
        setIsLoadingCounts(true)
        try {
            const response = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/alerta-tickets/conteos`,
                method: 'GET'
            })

            if (response.status === 'success') {
                const counts = response.data || {}
                setCasosCount(counts)
                
               
                
            } else {
                throw new Error(response.message || 'Error cargando conteos')
            }
        } catch (error) {
            console.error('Error cargando conteos:', error)
            toast.current?.show({
                severity: 'error',
                summary: 'Error',
                detail: 'Error cargando el resumen de casos',
                life: 5000
            })
            setCasosCount({})
        } finally {
            setIsLoadingCounts(false)
        }
    }

    // Cargar casos por tipo de pestaña
    const loadCasos = async (tabType) => {
        setIsLoadingCasos(true)
        try {
            const response = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/alerta-tickets/${tabType}`,
                method: 'GET'
            })

            if (response.status === 'success') {
                // Aplicar el mapeo de datos
                const mappedData = mapCasosData(response.data || [], tabType)
                setCasos(mappedData)
                
                
                
            } else {
                throw new Error(response.message || 'Error cargando casos')
            }
        } catch (error) {
            console.error(`Error cargando casos de ${tabType}:`, error)
            toast.current?.show({
                severity: 'error',
                summary: 'Error',
                detail: `Error cargando casos de ${tabType}`,
                life: 5000
            })
            setCasos([])
        } finally {
            setIsLoadingCasos(false)
        }
    }

    // Manejar cambio de pestaña
    const handleTabChange = async (newTab) => {
        setActiveTab(newTab)
        // Los casos se cargarán automáticamente por el useEffect
    }

    // Actualizar todos los datos
    const handleRefreshData = async () => {
        showLoader(true)
        try {
            await Promise.all([
                loadCasosCount(),
                loadCasos(activeTab)
            ])
            
            setLastUpdate(new Date())
            
            toast.current?.show({
                severity: 'success',
                summary: 'Datos actualizados',
                detail: 'Información de casos actualizada correctamente',
                life: 3000
            })
        } catch (error) {
            console.error('Error actualizando datos:', error)
            toast.current?.show({
                severity: 'error',
                summary: 'Error',
                detail: 'Error actualizando los datos',
                life: 5000
            })
        } finally {
            showLoader(false)
        }
    }

    // Manejar exportación de casos
    const handleExportCasos = async (fileName, tabType) => {
        try {
            showLoader(true)
            
            const response = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/alerta-tickets/${tabType}/export`,
                method: 'GET'
            })

            if (response.status === 'success') {
                // Crear y descargar archivo CSV
                const csvContent = response.data.csvContent || ''
                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
                const link = document.createElement('a')
                
                if (link.download !== undefined) {
                    const url = URL.createObjectURL(blob)
                    link.setAttribute('href', url)
                    link.setAttribute('download', `${fileName}-${new Date().toISOString().split('T')[0]}.csv`)
                    link.style.visibility = 'hidden'
                    document.body.appendChild(link)
                    link.click()
                    document.body.removeChild(link)
                }

                toast.current?.show({
                    severity: 'success',
                    summary: 'Exportación exitosa',
                    detail: 'El archivo CSV se ha descargado correctamente',
                    life: 3000
                })
            } else {
                throw new Error(response.message || 'Error en la exportación')
            }
        } catch (error) {
            console.error('Error exportando casos:', error)
            toast.current?.show({
                severity: 'error',
                summary: 'Error',
                detail: 'Error al exportar los casos',
                life: 5000
            })
        } finally {
            showLoader(false)
        }
    }

    // Formatear fecha de última actualización
    const formatLastUpdate = () => {
        if (!lastUpdate) return 'No disponible'
        
        return lastUpdate.toLocaleString('es-CO', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        })
    }

    //* render
    return (
        <section>
            <Toast ref={toast} />
            
            {/* Header unificado con otros módulos */}
            <div className={stylesPage.pageHeader}>
                <div className={stylesPage.headerContent}>
                    <div className={stylesPage.titleSection}>
                        <h1 className={stylesPage.pageTitle}>
                            <AssessmentIcon />
                            Sistema de Alerta de Tickets
                        </h1>
                        <p className={stylesPage.pageDescription}>
                            Monitoreo y gestión de incidencias escaladas a proveedores externos
                        </p>
                    </div>
                    
                    <div className={stylesPage.headerActions}>
                        <div className={stylesPage.infoChip}>
                            Total: <strong>{totalCasos}</strong> casos
                        </div>
                        
                        <div className={stylesPage.lastUpdate}>
                            <div>Última actualización:</div>
                            <small>{formatLastUpdate()}</small>
                        </div>
                        
                        <button
                            onClick={handleRefreshData}
                            disabled={isLoadingCounts || isLoadingCasos}
                            className={stylesPage.refreshButton}
                        >
                            <RefreshIcon />
                            Actualizar
                        </button>
                    </div>
                </div>
            </div>
            
            {/* Pestañas de navegación */}
            <ProveedorCasosTabs
                activeTab={activeTab}
                onTabChange={handleTabChange}
                casosCount={casosCount}
                currentUserId={userInfo.rowCode}
                isLoading={isLoadingCounts || isLoadingCasos}
                stylesPage={stylesPage}
            />

            <Divider sx={{ my: 3 }} />

            {/* Contenido de las pestañas */}
            <ProveedorCasosTable
                casos={casos}
                isLoading={isLoadingCasos}
                tabType={activeTab}
                onExport={handleExportCasos}
                stylesPage={stylesPage}
                emptyMessage="No hay casos disponibles para esta categoría"
            />
        </section>
    )
}

AlertaTicketsPage.propTypes = {
    infoPage: PropTypes.object
}

export default AlertaTicketsPage