'use client'

import { useContext, useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import PropTypes from 'prop-types'
import AppContext from '@/context/appContext'
import SaveRoute from '@/components/protectedRoute/saveRoute'
import stylesPage from './contentApp.module.css'
import Divider from '@mui/material/Divider'
import { Button } from 'primereact/button'
import { Dropdown } from 'primereact/dropdown'
import { useRouter } from 'next/navigation'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import { Person as PersonIcon } from '@mui/icons-material'
import Swal from 'sweetalert2'

const ChangeAgentPage  = ({
    infoPage = {
        title: 'Cambiar Agente',
        route: '/agente_incidencia/cambiar_agente',
        role: 'Agente de Incidencia'
    }
}) => {

    //* context
    const { changeTitle, showNavbar, changeUserInfo, appState, showLoader } = useContext(AppContext.Context)
    const { userInfo } = appState

    //* params
    const router = useRouter()
    const params = useParams()
    const idCaso = params?.id
    
    const [selectedAgent, setSelectedAgent] = useState(null)
    const [dropdownOptions, setDropdownOptions] = useState([])
    const [currentAgent, setCurrentAgent] = useState(null)
    const [currentAgentId, setCurrentAgentId] = useState(null)

    useEffect(() => {
        showLoader(false)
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
        
        if (idCaso) {
            loadCurrentAgent()
        }
    }, [idCaso])

    const onCancelClick = () => {
        router.push(`/agente_incidencia/${idCaso}`)
    }

    const loadCurrentAgent = async () => {
        try {
            const { status, data } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/agente_caso/${idCaso}`,
                method: 'GET'
            })
            
            if (status === 'success' && data?.agents) {
                setCurrentAgent(data.agents.usuarioAtendiendo)
                setCurrentAgentId(data.agents.usuarioAtendiendoId)
                loadAvailableAgents()
            }
        } catch (error) {
            console.error('Error al cargar agente actual:', error)
            await Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'No se pudo cargar el agente actual asignado.',
                confirmButtonColor: '#3085d6',
            })
        }
    }

    const loadAvailableAgents = async () => {
        try {
            const { data } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/agentes_casos`,
                method: 'GET'
            })

            let agentsList = []
            
            if (data?.data?.agents?.agents) {
                agentsList = data.data.agents.agents
            } else if (data?.agents?.agents) {
                agentsList = data.agents.agents
            } else if (Array.isArray(data?.agents)) {
                agentsList = data.agents
            } else if (Array.isArray(data)) {
                agentsList = data
            }

            if (currentAgentId) {
                agentsList = agentsList.filter(agent => {
                    // Comparamos los IDs como strings para evitar problemas de tipo
                    const agentId = agent.userCode?.toString() || agent.us_id?.toString()
                    return agentId !== currentAgentId.toString()
                })
            }

            if (agentsList.length > 0) {
                const options = agentsList.map((agent) => ({
                    label: agent.userNameComp || `${agent.us_nombre} ${agent.us_apellido}`,
                    value: agent.userCode || agent.us_id,
                    icon: <i className="pi pi-user" />,
                    raw: agent
                }))
                
                setDropdownOptions(options)
            } else {
                setDropdownOptions([])
                await Swal.fire({
                    icon: 'warning',
                    title: 'No hay agentes disponibles',
                    text: 'No se encontraron otros agentes para asignar.',
                    confirmButtonColor: '#3085d6',
                })
            }
        } catch (error) {
            console.error('Error al cargar agentes disponibles:', error)
            setDropdownOptions([])
            await Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'No se pudieron cargar los agentes disponibles.',
                confirmButtonColor: '#3085d6',
            })
        }
    }

    const onChangeAgent = async () => {
        if (!selectedAgent) {
            await Swal.fire({
                icon: 'warning',
                title: 'Selección requerida',
                text: 'Debe seleccionar un nuevo agente.',
                confirmButtonColor: '#3085d6',
            })
            return
        }

        if (selectedAgent.toString() === currentAgentId?.toString()) {
            await Swal.fire({
                icon: 'error',
                title: 'Selección inválida',
                text: 'Debe seleccionar un agente diferente al actual.',
                confirmButtonColor: '#3085d6',
            })
            return
        }

        try {
            const payload = {
                agentenuevo: selectedAgent
            }

            const { status, data } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/cambiar_agente/${idCaso}`,
                method: 'PUT',
                body: payload
            })

            if (status === 'success' || status === 200) {
                await Swal.fire({
                    icon: 'success',
                    title: '¡Éxito!',
                    text: 'Agente cambiado exitosamente.',
                    confirmButtonColor: '#3085d6',
                })
                router.push(`/agente_incidencia/${idCaso}`)
            } else {
                await Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: `Error al cambiar agente: ${data?.message || 'intente nuevamente'}`,
                    confirmButtonColor: '#3085d6',
                })
                console.error('Error al cambiar agente', data)
            }
        } catch (error) {
            console.error('Error al cambiar agente:', error)
            await Swal.fire({
                icon: 'error',
                title: 'Error inesperado',
                text: 'Ocurrió un error al intentar cambiar el agente.',
                confirmButtonColor: '#3085d6',
            })
        }
    }

    return (
        <section className={stylesPage.content}>
            <section className={stylesPage.sectionDetalle}>
                <div className={stylesPage.gridTop}>                    
                    <div className={stylesPage.gridItem}>
                        <span className={stylesPage.label}>
                            <PersonIcon fontSize="small" className={stylesPage.icon} /> 
                            Agente técnico LMS Asignado Caso: {idCaso}
                        </span>
                        <span className={stylesPage.value}> 
                            {currentAgent || 'Cargando...'}
                        </span>
                    </div>
                </div>

                <div className={stylesPage.gridTop}>
                    <div className={stylesPage.gridItem}>
                        <span className={stylesPage.label}>
                            <PersonIcon fontSize="small" className={stylesPage.icon} /> 
                            Nuevo agente:
                        </span>
                    </div>                       
                </div>
            </section>
            
            <div className={stylesPage.selectContainer}>
                <Dropdown
                    value={selectedAgent}
                    options={dropdownOptions}
                    onChange={(e) => setSelectedAgent(e.value)}
                    placeholder="Seleccione un agente"
                    className={`${stylesPage.select} ${stylesPage.selectInput}`}
                    optionLabel="label"
                    filter
                    showClear
                    filterBy="label"
                />
            </div>

            <Divider sx={{ my: 3 }} /> 

            <div className={stylesPage.actionBtns}>
                <Button 
                    label="Cambiar Agente"
                    outlined
                    className={stylesPage.actionBtn}
                    onClick={onChangeAgent}
                    disabled={!selectedAgent || selectedAgent.toString() === currentAgentId?.toString() || dropdownOptions.length === 0}
                />
                <Button 
                    label="Cancelar"
                    outlined
                    onClick={onCancelClick}
                    className={stylesPage.actionBtn}
                />
            </div>
        </section>
    )
}

ChangeAgentPage.propTypes = {
    infoPage: PropTypes.object
}

export default ChangeAgentPage