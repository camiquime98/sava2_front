'use client'

import { useState, useEffect, useContext } from 'react'
import PropTypes from 'prop-types'
import AppContext from '@/context/appContext'
import SaveRoute from '@/components/protectedRoute/saveRoute'
import { Card } from 'primereact/card'
import { useRouter } from 'next/navigation'
import { Calendar } from 'primereact/calendar'
import { Button } from 'primereact/button'
import { ProgressSpinner } from 'primereact/progressspinner'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import Swal from 'sweetalert2'
import stylesPage from './mainPage.module.css'
import useRegisterVisit from '@/components/customHooks/private/useRegisterVisit.jsx'

const ManageSupportCasesPage = ({
    infoPage = {
        title: 'Soporte casos',
        route: '/soporte_casos',
        role: 'Soporte Casos'
    }
}) => {
    // Context
    const { changeTitle, showNavbar, changeUserInfo, appState, showLoader } = useContext(AppContext.Context)
    const { userInfo } = appState
    const router = useRouter()
    const registerVisit = useRegisterVisit()
    // Estados
    const [dashboardData, setDashboardData] = useState({
        totalCasos: 0,
        casosNuevos: 0,
        casosAbiertos: 0,
        casosEnProgreso: 0,
        casosResueltos: 0,
        casosCerrados: 0,
        casosEscalados: 0
    })
    const [cargando, setCargando] = useState(true)
    const [fechaInicio, setFechaInicio] = useState(new Date(new Date().setDate(new Date().getDate() - 30)))
    const [fechaFin, setFechaFin] = useState(new Date())
    
    // Effects
    useEffect(() => {
        const initPage = async () => {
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
            
            // Carga inicial de datos al montar el componente
            await cargarDatosDashboard()
            
            showLoader(false)
            registerVisit('Soporte casos')
        }
        
        initPage()
        // No incluimos cargarDatosDashboard en las dependencias para evitar llamadas duplicadas
    }, []) // Solo se ejecuta al montar el componente

    // Métodos
    const cargarDatosDashboard = async () => {
        setCargando(true)
        try {
            // Formatear fechas para la API
            const fechaInicioStr = fechaInicio.toISOString().split('T')[0]
            const fechaFinStr = fechaFin.toISOString().split('T')[0]
            const userId = userInfo.id
            const body = {
                fecha_inicio: fechaInicioStr,
                fecha_fin: fechaFinStr,
                agente_id: userId,
            }
            const { status, message, data } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/soporte/casos/estadisticas`,
                method: 'POST',
                body
            })

            if (status === 'error') {
                Swal.fire({
                    title: 'Error',
                    text: message || 'No se pudieron cargar las estadísticas',
                    icon: 'error',
                    showConfirmButton: false,
                    timer: 2000,
                    timerProgressBar: true
                })
                return
            }

            setDashboardData(data)
        } catch (error) {
            console.error('Error cargando estadísticas:', error)
            Swal.fire({
                title: 'Error',
                text: 'Ocurrió un error al cargar los datos del dashboard',
                icon: 'error',
                showConfirmButton: false,
                timer: 2000,
                timerProgressBar: true
            })
        } finally {
            setCargando(false)
        }
    }

    const handleFiltrar = () => {
        cargarDatosDashboard()
    }

    const irADetalles = (filtro) => {
        // Construir query parameters para filtrar en la página de detalles
        const params = new URLSearchParams({
            fecha_problema_inicio: fechaInicio.toISOString().split('T')[0],
            fecha_problema_fin: fechaFin.toISOString().split('T')[0]
        })
        
        if (filtro) {
            params.append('estado_caso', filtro)
        }
        
        router.push(`soporte_casos/casos_asignados?${params.toString()}`)
    }
    
    // Renderizar tarjeta personalizada
    const renderCardItem = (title, value, icon, colorClass, onClick) => (
        <div 
            className={`${stylesPage.customCard} ${colorClass}`} 
            onClick={onClick}
            style={{ cursor: 'pointer' }}
        >
            <div className={stylesPage.cardContent}>
                <div className={stylesPage.cardTitle}>{title}</div>
                <div className={stylesPage.cardValue}>{value}</div>
                <div className={stylesPage.cardIcon}>
                    <i className={`pi ${icon}`}></i>
                    <div className={stylesPage.actionText}>Ver detalles</div>
                </div>
            </div>
        </div>
    )
    
    return (
        <div className={stylesPage.dashboardContainer}>
            {/* Filtros */}
            <div className={stylesPage.filterContainer}>
                <Card className={stylesPage.filterCard}>
                    <div className={stylesPage.filterGrid}>
                        <div className={stylesPage.filterItem}>
                            <label htmlFor="fecha-inicio" className={stylesPage.filterLabel}>
                                Fecha de inicio
                            </label>
                            <Calendar
                                id="fecha-inicio"
                                value={fechaInicio}
                                onChange={(e) => setFechaInicio(e.value)}
                                dateFormat="dd/mm/yy"
                                className={stylesPage.calendarFullWidth}
                                showIcon
                            />
                        </div>
                        
                        <div className={stylesPage.filterItem}>
                            <label htmlFor="fecha-fin" className={stylesPage.filterLabel}>
                                Fecha de fin
                            </label>
                            <Calendar
                                id="fecha-fin"
                                value={fechaFin}
                                onChange={(e) => setFechaFin(e.value)}
                                dateFormat="dd/mm/yy"
                                className={stylesPage.calendarFullWidth} // Clase personalizada
                                showIcon
                                minDate={fechaInicio}
                            />
                        </div>
                        
                        <div className={stylesPage.filterButton}>
                            <Button 
                                label="Filtrar" 
                                icon="pi pi-filter" 
                                className={stylesPage.buttomFormat}
                                onClick={handleFiltrar}  // Usar la nueva función
                            />
                        </div>
                    </div>
                </Card>
                <div className={stylesPage.dividerClear}></div>
            </div>

            {/* Indicador de carga */}
            {cargando ? (
                <div className={stylesPage.loaderContainer}>
                    <ProgressSpinner style={{ width: '50px', height: '50px' }} />
                </div>
            ) : (
                <div className={stylesPage.cardGrid}>
                    {/* Tarjetas de resumen */}
                    {renderCardItem(
                        'Total de Casos', 
                        dashboardData.totalCasos, 
                        'pi-ticket', 
                        stylesPage.cardTotal, 
                        () => irADetalles()
                    )}
                    
                    {renderCardItem(
                        'Abiertos', 
                        dashboardData.casosAbiertos, 
                        'pi-plus-circle', 
                        stylesPage.cardNew, 
                        () => irADetalles('1')
                    )}
                    
                    {renderCardItem(
                        'En proceso', 
                        dashboardData.casosEnProceso, 
                        'pi-folder-open', 
                        stylesPage.cardProgress, 
                        () => irADetalles('2')
                    )}
                    
                    {renderCardItem(
                        'Pendientes usuario', 
                        dashboardData.casosPendienteUsuario, 
                        'pi-spinner', 
                        stylesPage.cardEscalated, 
                        () => irADetalles('3')
                    )}
                    
                    {renderCardItem(
                        'Solucionado', 
                        dashboardData.casosSolucionados, 
                        'pi-check-circle', 
                        stylesPage.cardResolved, 
                        () => irADetalles('4')
                    )}
                    
                    {renderCardItem(
                        'Cerrados', 
                        dashboardData.casosCerrados, 
                        'pi-lock', 
                        stylesPage.cardClosed, 
                        () => irADetalles('5')
                    )}
                    
                    {renderCardItem(
                        'Escalados', 
                        dashboardData.casosEscalados, 
                        'pi-arrow-up', 
                        stylesPage.cardEscalated, 
                        () => irADetalles('6')
                    )}
                    {renderCardItem(
                        'Expirados', 
                        dashboardData.casosExpirados, 
                        'pi-calendar-times', 
                        stylesPage.cardExpirated, 
                        () => irADetalles('7')
                    )}
                    {renderCardItem(
                        'Anulados', 
                        dashboardData.casosAnulados, 
                        'pi-ban', 
                        stylesPage.cardAnulated, 
                        () => irADetalles('8')
                    )}
                </div>
            )}
        </div>
    )
}

ManageSupportCasesPage.propTypes = {
    infoPage: PropTypes.object
}

export default ManageSupportCasesPage