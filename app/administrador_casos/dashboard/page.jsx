'use client'
import { useContext, useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import AppContext from '@/context/appContext'

// Componentes
import SaveRoute from '@/components/protectedRoute/saveRoute'
import Grid from '@mui/material/Grid'
import StatusCard from '../componentes/StatusCard'
import PieChartCasos from '../componentes/PieChartCasos'

// Íconos
import AutorenewIcon from '@mui/icons-material/Autorenew'
import SettingsIcon from '@mui/icons-material/Settings'
import PublicIcon from '@mui/icons-material/Public'
import LayersIcon from '@mui/icons-material/Layers'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import DoneAllIcon from '@mui/icons-material/DoneAll'
import EventBusyIcon from '@mui/icons-material/EventBusy'
import CancelIcon from '@mui/icons-material/Cancel'
import WbSunnyIcon from '@mui/icons-material/WbSunny'

const ManageCasesPage = ({
    infoPage = {
        title: 'Administrador Incidencias | Resumen de Casos por Estado',
        route: '/administrador_casos/dashboard',
        role: 'ADMINISTRADOR REPORTE DE CASOS'
    }
}) => {
    const [data, setData] = useState({})

    const { changeTitle, showNavbar, changeUserInfo, appState, showLoader } = useContext(AppContext.Context)
    const { userInfo } = appState

    useEffect(() => {
        showLoader(true)
        window.innerWidth <= 1380 ? showNavbar(false) : showNavbar(true)
        changeTitle(infoPage.title)
        SaveRoute({
            routeInfo: infoPage.route,
            title: infoPage.title,
            role: infoPage.role
        })
        changeUserInfo({ ...userInfo, role: infoPage.role })
        
        fetch('/mock/estadisticas-casos.json')
            .then(res => res.json())
            .then(setData)

        
        showLoader(false)

    }, [])

    const cards = [
        { icon: AutorenewIcon, count: data.nuevos, label: 'Nuevos' },
        { icon: SettingsIcon, count: data.proceso, label: 'En Proceso' },
        { icon: PublicIcon, count: data.ecosistema, label: 'En Ecosistema' },
        { icon: LayersIcon, count: data.nivel2, label: 'En Nivel 2' },
        { icon: AccessTimeIcon, count: data.pendiente, label: 'Pendiente Usuario' },
        { icon: DoneAllIcon, count: data.solucionados, label: 'Solucionados' },
        { icon: CheckCircleIcon, count: data.cerrados, label: 'Cerrados' },
        { icon: EventBusyIcon, count: data.expirados, label: 'Expirados' },
        { icon: CancelIcon, count: data.anulados, label: 'Anulados' },
        { icon: WbSunnyIcon, count: data.duracion, label: 'Larga Duración' },
    ]

    const pieData = [
        { name: 'Nuevos', value: data.nuevos },
        { name: 'En Proceso', value: data.proceso },
        { name: 'En Ecosistema', value: data.ecosistema },
        { name: 'En Nivel 2', value: data.nivel2 },
        { name: 'Pendiente Usuario', value: data.pendiente },
        { name: 'Solucionados', value: data.solucionados },
        { name: 'Cerrados', value: data.cerrados },
        { name: 'Expirados', value: data.expirados },
        { name: 'Anulados', value: data.anulados },
        { name: 'Larga Duración', value: data.duracion }
    ]

    return (
        <section className="p-4">
            <Grid container spacing={2} sx={{ marginTop: 2 }}>
                {cards.map((card, i) => (
                    <Grid item xs={12} sm={6} md={4} lg={3} key={i}>
                        <StatusCard {...card} />
                    </Grid>
                ))}
            </Grid>

            <PieChartCasos data={pieData} />
        </section>
        
    )
}

ManageCasesPage.propTypes = {
    infoPage: PropTypes.object
}

export default ManageCasesPage
