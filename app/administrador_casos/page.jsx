'use client'
import { useContext, useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import AppContext from '@/context/appContext'

/* stylesPage */
import stylesPage from './contentApp.module.css'

/* Componentes */
import SaveRoute from '@/components/protectedRoute/saveRoute'
import Grid from '@mui/material/Grid'
import StatusCard from './componentes/StatusCard'
import PieChartCasos from './componentes/PieChartCasos'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'

/* Íconos */
import AutorenewIcon from '@mui/icons-material/Autorenew'
import SettingsSuggestIcon from '@mui/icons-material/SettingsSuggest'
import GroupsIcon from '@mui/icons-material/Groups'
import EngineeringIcon from '@mui/icons-material/Engineering'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import EmojiObjectsIcon from '@mui/icons-material/EmojiObjects'
import EventBusyIcon from '@mui/icons-material/EventBusy'
import NotInterestedIcon from '@mui/icons-material/NotInterested'
import WbSunnyIcon from '@mui/icons-material/WbSunny'
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts'
import FilterAltIcon from '@mui/icons-material/FilterAlt'
import CalendarTodayIcon from '@mui/icons-material/CalendarToday'

/* prime react components */
import { Button } from 'primereact/button'
import { Calendar } from 'primereact/calendar'

const ManageCasesPage = ({
    infoPage = {
        title: 'Administrador Incidencias | Resumen de Casos por Estado',
        route: '/administrador_casos',
        role: 'ADMINISTRADOR REPORTE DE CASOS'
    }
}) => {
    // Resumen de Casos por Estado
    const [listCases, setListCases] = useState([])

    const { changeTitle, showNavbar, changeUserInfo, appState, showLoader } = useContext(AppContext.Context)
    const { userInfo } = appState

    // Obtener fecha actual
    const today = new Date()

    // Crear el primer día del mes actual
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)

    // Estado de fechas
    const [startDate, setStartDate] = useState(firstDayOfMonth)
    const [endDate, setEndDate] = useState(today)

    // const [chartData, setChartData] = useState(null)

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

        loadCases()

    }, [])

    const loadCases = async () => {
        showLoader(true)
        const { data, status, message } = await ConsumerAPI({
            url: `${process.env.NEXT_PUBLIC_API_URL}/administrador_casos/getSummaryCasesState`,
            method: 'POST',
            body: {
                startDate: startDate.toISOString().split('T')[0] + ' 00:00:00',
                endDate: endDate.toISOString().split('T')[0] + ' 23:59:59'
            }
        })

        if (status === 'error') {
            console.log(message)
            showLoader(false)
            return
        }

        setListCases(data)
        showLoader(false)
    }

    const totalCases = listCases.reduce((acc, item) => {
        acc.nuevos += item.nuevos || 0
        acc.proceso += item.proceso || 0
        acc.ecosistema += item.ecosistema || 0
        acc.nivel2 += item.nivel2 || 0
        acc.administrador += item.administrador || 0
        acc.pendiente += item.pendiente || 0
        acc.expirados += item.expirados || 0
        acc.anulados += item.anulados || 0
        acc.cerrados += item.cerrados || 0
        acc.solucionados += item.solucionados || 0
        acc.duracion += item.duracion || 0
        return acc
    }, {
        nuevos: 0, proceso: 0, ecosistema: 0, nivel2: 0, administrador: 0,
        pendiente: 0, expirados: 0, anulados: 0, cerrados: 0,
        solucionados: 0, duracion: 0
    })

    const cards = [
        { icon: AutorenewIcon, count: Number(totalCases.nuevos), label: 'Nuevos', eca_id: 0 },
        { icon: SettingsSuggestIcon, count: Number(totalCases.proceso), label: 'En Proceso', eca_id: 1 },
        { icon: ManageAccountsIcon, count: Number(totalCases.administrador), label: 'En Administrador', eca_id: 6 },
        { icon: GroupsIcon, count: Number(totalCases.ecosistema), label: 'En Ecosistema', eca_id: 102 },
        { icon: EngineeringIcon, count: Number(totalCases.nivel2), label: 'En Nivel 2', eca_id: 5 },
        { icon: AccessTimeIcon, count: Number(totalCases.pendiente), label: 'Pendiente Usuario', eca_id: 7 },
        { icon: EmojiObjectsIcon, count: Number(totalCases.solucionados), label: 'Solucionados', eca_id: 101 },
        { icon: CheckCircleIcon, count: Number(totalCases.cerrados), label: 'Cerrados', eca_id: 100 },
        { icon: EventBusyIcon, count: Number(totalCases.expirados), label: 'Expirados', eca_id: 8 },
        { icon: NotInterestedIcon, count: Number(totalCases.anulados), label: 'Anulados', eca_id: 9 },
        { icon: WbSunnyIcon, count: Number(totalCases.duracion), label: 'Larga Duración', eca_id: 104 },
    ]

    const pieData = [
        { name: 'Nuevos', value: Number(totalCases.nuevos) },
        { name: 'En Proceso', value: Number(totalCases.proceso) },
        { name: 'En Administrador', value: Number(totalCases.administrador) },
        { name: 'En Ecosistema', value: Number(totalCases.ecosistema) },
        { name: 'En Nivel 2', value: Number(totalCases.nivel2) },
        { name: 'Pendiente Usuario', value: Number(totalCases.pendiente) },
        { name: 'Solucionados', value: Number(totalCases.solucionados) },
        { name: 'Cerrados', value: Number(totalCases.cerrados) },
        { name: 'Expirados', value: Number(totalCases.expirados) },
        { name: 'Anulados', value: Number(totalCases.anulados) },
        { name: 'Larga Duración', value: Number(totalCases.duracion) }
    ]

    return (
        <div className={stylesPage.container}>

            {/* <Card className={stylesPage.card}> */}

            <div className={stylesPage.filtersContainer}>
                <div className={stylesPage.gridFilters}>
                    <div className={stylesPage.imputFecha}>
                        <span className={stylesPage.filterBox}>
                            <CalendarTodayIcon sx={{ fontSize: 15 }} />
                            <span className={stylesPage.tituloFiltro} >Fecha Inicial</span>
                        </span>
                        <Calendar
                            value={startDate}
                            onChange={(e) => setStartDate(e.value)}
                            dateFormat="yy-mm-dd"
                            className={`${stylesPage.calendar} ${stylesPage.calendarInput} ${stylesPage.calendarInputDate}`}
                        />
                    </div>
                    <div className={stylesPage.imputFecha}>
                        <span className={stylesPage.filterBox}>
                            <CalendarTodayIcon sx={{ fontSize: 15 }} />
                            <span className={stylesPage.tituloFiltro} >Fecha Fin</span>
                        </span>
                        <Calendar
                            value={endDate}
                            onChange={(e) => setEndDate(e.value)}
                            dateFormat="yy-mm-dd"
                            className={`${stylesPage.calendar} ${stylesPage.calendarInput} ${stylesPage.calendarInputDate}`}
                        />

                    </div>
                    <div className={stylesPage.imputFecha}>
                        <Button
                            label='Aplicar Filtros'
                            onClick={loadCases}
                            className={stylesPage.btnFilter}
                        >
                            <FilterAltIcon />
                        </Button>

                    </div>
                    <div className={stylesPage.imputFecha}>
                        <Button
                            label='Borrar Filtros'
                            onClick={loadCases}
                            className={stylesPage.btnFilter}
                        >
                            <FilterAltIcon />
                        </Button>
                    </div >

                </div>

            </div>


            {/* </Card> */}

            <section className={stylesPage.cardPanel}>
                <Grid
                    container
                    spacing={3} // Aumenta el espacio entre tarjetas
                    className={stylesPage.cardPanelGrid}
                    sx={{ mt: 2 }}
                >
                    {cards.map((card, i) => (
                        <Grid
                            item
                            xs={12}  // Toma 100% del ancho en pantallas pequeñas
                            sm={6}   // 2 por fila en pantallas medianas
                            md={4}   // 3 por fila en pantallas más grandes
                            lg={3}   // 4 por fila en pantallas grandes
                            key={i}
                        >
                            <StatusCard
                                {...card}
                                startDate={startDate}
                                endDate={endDate}
                            />
                        </Grid>
                    ))}
                </Grid>
            </section>
            <PieChartCasos data={pieData} />

        </div>

    )
}

ManageCasesPage.propTypes = {
    infoPage: PropTypes.object
}

export default ManageCasesPage
