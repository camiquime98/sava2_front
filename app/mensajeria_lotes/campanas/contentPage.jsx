'use client'

import { useState, useEffect, useContext, useRef } from 'react'
import { Card } from 'primereact/card'
import { TabView, TabPanel } from 'primereact/tabview'
import { Toast } from 'primereact/toast'
import { Badge } from 'primereact/badge'
import PropTypes from 'prop-types'
import AppContext from '@/context/appContext'
import SaveRoute from '@/components/protectedRoute/saveRoute'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import ConsumerAPIFormData from '@/components/shared/consumerAPI/consumerAPIFormData'
import CrearCampanaComponent from '@/components/shared/mensajeria/CrearCampanaComponent'
import CampanasPendientesComponent from '@/components/shared/mensajeria/CampanasPendientesComponent'
import HistorialEnviosComponent from '@/components/shared/mensajeria/HistorialEnviosComponent'
import styles from './campanas.module.css'

const CampanasPage = ({
    infoPage = {
        title: 'Gestión de Campañas',
        route: '/mensajeria_lotes/campanas',
        role: 'Mensajería Masiva'
    }
}) => {
    // Context
    const { changeTitle, showNavbar, showLoader, changeUserInfo, appState } = useContext(AppContext.Context)
    const { userInfo } = appState
    const toast = useRef(null)

    // Estados
    const [activeTab, setActiveTab] = useState(0)
    const [plantillas, setPlantillas] = useState([])
    const [campanasPendientes, setCampanasPendientes] = useState([])
    const [historialEnvios, setHistorialEnvios] = useState([])
    const [loading, setLoading] = useState(false)
    const [totales, setTotales] = useState({
        plantillas: 0,
        campanasPendientes: 0,
        enviosRealizados: 0
    })

    // Efectos
    useEffect(() => {
        const initPage = async () => {
            try {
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
                await loadInitialData()
            } catch (error) {
                console.error('Error inicializando la página:', error)
            } finally {
                showLoader(false)
            }
        }

        initPage()
    }, [])

    // Métodos
    const showToast = (severity, summary, detail) => {
        if (toast.current) {
            toast.current.show({
                severity,
                summary,
                detail,
                life: 3000
            })
        }
    }

    const loadInitialData = async () => {
        setLoading(true)
        try {
            await Promise.all([
                loadPlantillas(),
                loadCampanasPendientes(),
                loadTotales()
            ])
        } catch (error) {
            console.error('Error cargando datos iniciales:', error)
            showToast('error', 'Error', 'No se pudieron cargar los datos iniciales')
        } finally {
            setLoading(false)
        }
    }

    const loadPlantillas = async (pagina = 1) => {
        try {
            const { data, status, message } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/mensajeria_lotes/plantillas`,
                method: 'POST',
                body: { pagina, usuario_id: userInfo.id }
            })

            if (status === 'error') {
                showToast('error', 'Error', message)
                return
            }

            setPlantillas(data.plantillas || [])
            setTotales(prev => ({ ...prev, plantillas: data.total || 0 }))
        } catch (error) {
            console.error('Error cargando plantillas:', error)
        }
    }

    const loadCampanasPendientes = async (pagina = 1) => {
        try {
            const { data, status, message } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/mensajeria_lotes/campanas_pendientes`,
                method: 'POST',
                body: { pagina, usuario_id: userInfo.id }
            })

            if (status === 'error') {
                showToast('error', 'Error', message)
                return
            }

            setCampanasPendientes(data.campanas || [])
            setTotales(prev => ({ ...prev, campanasPendientes: data.total || 0 }))
        } catch (error) {
            console.error('Error cargando campañas pendientes:', error)
        }
    }

    const loadTotales = async () => {
        try {
            const { data, status } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/mensajeria_lotes/totales`,
                method: 'POST',
                body: { usuario_id: userInfo.id }
            })

            if (status === 'success' && data) {
                setTotales(data)
            }
        } catch (error) {
            console.error('Error cargando totales:', error)
        }
    }

    const loadHistorialEnvios = async (fechaInicial, fechaFinal) => {
        try {
            const { data, status, message } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/mensajeria_lotes/historial_envios`,
                method: 'POST',
                body: { 
                    fecha_inicial: fechaInicial, 
                    fecha_final: fechaFinal,
                    usuario_id: userInfo.id 
                }
            })

            if (status === 'error') {
                showToast('error', 'Error', message)
                return
            }

            setHistorialEnvios(data.envios || [])
            setTotales(prev => ({ ...prev, enviosRealizados: data.total || 0 }))
        } catch (error) {
            console.error('Error cargando historial de envíos:', error)
            showToast('error', 'Error', 'No se pudo cargar el historial de envíos')
        }
    }

    const handleCrearCampana = async (formData) => {
        setLoading(true)
        try {
            const { data, status, message } = await ConsumerAPIFormData({
                url: `${process.env.NEXT_PUBLIC_API_URL}/mensajeria_lotes/crear_campana`,
                method: 'POST',
                body: formData,
                isFormData: true
            })

            if (status === 'error') {
                showToast('error', 'Error', message)
                return { success: false, message }
            }

            showToast('success', 'Éxito', 'Campaña creada correctamente')
            await loadCampanasPendientes()
            return { success: true, data }
        } catch (error) {
            console.error('Error creando campaña:', error)
            showToast('error', 'Error', 'No se pudo crear la campaña')
            return { success: false, message: 'Error interno del servidor' }
        } finally {
            setLoading(false)
        }
    }

    const handleEnviarCampana = async (idCampana, conEncabezadoPie = false) => {
        setLoading(true)
        try {
            const { data, status, message } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/mensajeria_lotes/enviar_campana`,
                method: 'POST',
                body: { 
                    id_campana: idCampana, 
                    con_encabezado_pie: conEncabezadoPie,
                    usuario_id: userInfo.id 
                }
            })

            if (status === 'error') {
                showToast('error', 'Error', message)
                return { success: false }
            }

            showToast('success', 'Éxito', `Campaña enviada correctamente. ${data.envios} emails enviados`)
            await loadCampanasPendientes()
            return { success: true, data }
        } catch (error) {
            console.error('Error enviando campaña:', error)
            showToast('error', 'Error', 'No se pudo enviar la campaña')
            return { success: false }
        } finally {
            setLoading(false)
        }
    }

    const handleEliminarCampana = async (idCampana) => {
        setLoading(true)
        try {
            const { status, message } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/mensajeria_lotes/eliminar_campana`,
                method: 'POST',
                body: { id_campana: idCampana, usuario_id: userInfo.id }
            })

            if (status === 'error') {
                showToast('error', 'Error', message)
                return { success: false }
            }

            showToast('success', 'Éxito', 'Campaña eliminada correctamente')
            await loadCampanasPendientes()
            return { success: true }
        } catch (error) {
            console.error('Error eliminando campaña:', error)
            showToast('error', 'Error', 'No se pudo eliminar la campaña')
            return { success: false }
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className={styles.container}>
            <Toast ref={toast} />
            
            <Card className={styles.mainCard}>
                <TabView 
                    activeIndex={activeTab} 
                    onTabChange={(e) => setActiveTab(e.index)}
                    className={styles.tabView}
                >
                    <TabPanel
                        header={
                            <div className="flex align-items-center">
                                <i className="pi pi-plus-circle mr-2"></i>
                                <span>Crear Campaña</span>
                            </div>
                        }
                    >
                        <CrearCampanaComponent
                            onCrearCampana={handleCrearCampana}
                            plantillas={plantillas}
                            loading={loading}
                            showToast={showToast}
                            userInfo={userInfo}
                        />
                    </TabPanel>

                    <TabPanel
                        header={
                            <div className="flex align-items-center">
                                <i className="pi pi-clock mr-2"></i>
                                <span>Campañas Pendientes</span>
                                <Badge 
                                    value={totales.campanasPendientes} 
                                    severity="warning" 
                                    className="ml-2"
                                />
                            </div>
                        }
                    >
                        <CampanasPendientesComponent
                            campanas={campanasPendientes}
                            onEnviarCampana={handleEnviarCampana}
                            onEliminarCampana={handleEliminarCampana}
                            onRecargarCampanas={loadCampanasPendientes}
                            loading={loading}
                            showToast={showToast}
                        />
                    </TabPanel>

                    <TabPanel
                        header={
                            <div className="flex align-items-center">
                                <i className="pi pi-history mr-2"></i>
                                <span>Historial de Envíos</span>
                                <Badge 
                                    value={totales.enviosRealizados} 
                                    severity="info" 
                                    className="ml-2"
                                />
                            </div>
                        }
                    >
                        <HistorialEnviosComponent
                            envios={historialEnvios}
                            onCargarHistorial={loadHistorialEnvios}
                            loading={loading}
                            showToast={showToast}
                        />
                    </TabPanel>
                </TabView>
            </Card>
        </div>
    )
}

CampanasPage.propTypes = {
    infoPage: PropTypes.object
}

export default CampanasPage