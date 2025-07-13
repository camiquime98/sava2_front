'use client'

import { useState, useEffect, useContext, useRef } from 'react'
import { Toast } from 'primereact/toast'
import AppContext from '@/context/appContext'
import SaveRoute from '@/components/protectedRoute/saveRoute'

// Vistas
import ListaPlantillas from '@/app/mensajeria_lotes/plantillas/views/ListaPlantillas'
import CrearPlantilla from '@/app/mensajeria_lotes/plantillas/views/CrearPlantilla'
import EditarPlantilla from '@/app/mensajeria_lotes/plantillas/views/EditarPlantilla'
import VisualizarPlantilla from '@/app/mensajeria_lotes/plantillas/views/VisualizarPlantilla'

// Estilos
import styles from '@/app/mensajeria_lotes/plantillas/styles/plantillas.module.css'

const PlantillasPage = () => {
    // Context
    const { changeTitle, showNavbar, showLoader, changeUserInfo, appState } = useContext(AppContext.Context)
    const { userInfo } = appState
    const toast = useRef(null)

    // Estados de navegación
    const [vistaActual, setVistaActual] = useState('lista') // 'lista', 'crear', 'editar', 'visualizar'
    const [plantillaSeleccionada, setPlantillaSeleccionada] = useState(null)

    // Información de la página
    const infoPage = {
        title: 'Gestión de Plantillas',
        route: '/mensajeria_lotes/plantillas',
        role: 'Mensajería Masiva'
    }

    // Inicialización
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
            } catch (error) {
                console.error('Error inicializando la página:', error)
                showToast('error', 'Error', 'No se pudieron cargar los datos iniciales')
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

    // Navegación entre vistas
    const handleVolverALista = () => {
        setVistaActual('lista')
        setPlantillaSeleccionada(null)
    }

    const handleCrear = () => {
        setVistaActual('crear')
        setPlantillaSeleccionada(null)
    }

    const handleEditar = (plantilla) => {
        setPlantillaSeleccionada(plantilla)
        setVistaActual('editar')
    }

    const handleVisualizar = (plantilla) => {
        setPlantillaSeleccionada(plantilla)
        setVistaActual('visualizar')
    }

    const handlePlantillaCreada = () => {
        handleVolverALista()
    }

    const handlePlantillaActualizada = () => {
        handleVolverALista()
    }

    // Renderizado condicional según la vista actual
    const renderVistaActual = () => {
        switch (vistaActual) {
        case 'crear':
            return (
                <CrearPlantilla
                    userInfo={userInfo}
                    showToast={showToast}
                    onVolver={handleVolverALista}
                    onPlantillaCreada={handlePlantillaCreada}
                />
            )

        case 'editar':
            return (
                <EditarPlantilla
                    plantilla={plantillaSeleccionada} // Changed from selectedPlantilla
                    userInfo={userInfo}
                    showToast={showToast}
                    onVolver={handleVolverALista} // Changed from handleVolver
                    onPlantillaActualizada={handlePlantillaActualizada}
                />
            )

        case 'visualizar':
            return (
                <VisualizarPlantilla
                    plantilla={plantillaSeleccionada}
                    onVolver={handleVolverALista}
                    onEditar={handleEditar}
                />
            )

        case 'lista':
        default:
            return (
                <div className={styles.content}>
                    <ListaPlantillas
                        userInfo={userInfo}
                        showToast={showToast}
                        onCrear={handleCrear}
                        onEditar={handleEditar}
                        onVisualizar={handleVisualizar}
                    />
                </div>
            )
        }
    }

    return (
        <>
            <Toast ref={toast} />
            {renderVistaActual()}
        </>
    )
}

export default PlantillasPage