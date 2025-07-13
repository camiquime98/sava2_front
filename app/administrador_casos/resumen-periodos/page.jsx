'use client'

import { useContext, useEffect, useState, useRef } from 'react'
import PropTypes from 'prop-types'
import AppContext from '@/context/appContext'
import stylesPage from '../contentApp.module.css'

import { FilterMatchMode } from 'primereact/api'
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { Calendar } from 'primereact/calendar'
import { Button } from 'primereact/button'
import { InputText } from 'primereact/inputtext'
import { addLocale, locale } from 'primereact/api'
import Grid from '@mui/material/Grid'
import Divider from '@mui/material/Divider'
import AutorenewIcon from '@mui/icons-material/Autorenew'
import SettingsSuggestIcon from '@mui/icons-material/SettingsSuggest'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import EventBusyIcon from '@mui/icons-material/EventBusy'
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts'
import ViewIcon from '@mui/icons-material/Visibility'
import StatusCard from './componentes/StatusCard'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import SaveRoute from '@/components/protectedRoute/saveRoute'
import Link from 'next/link'

addLocale('es', {
    firstDayOfWeek: 1,
    dayNames: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
    dayNamesShort: ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'],
    dayNamesMin: ['D', 'L', 'M', 'X', 'J', 'V', 'S'],
    monthNames: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
    monthNamesShort: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
    today: 'Hoy',
    clear: 'Limpiar',
    dateFormat: 'yy-mm-dd',
    weekHeader: 'Sm'
})

locale('es')

const SupportPage = ({
    infoPage = {
        title: 'Administrador Incidencias | Listado General de Casos',
        route: '/administrador_casos/periodos',
        role: 'ADMINISTRADOR REPORTE DE CASOS'
    }
}) => {

    //* context
    const { appState, showNavbar, changeTitle, changeUserInfo, showLoader } = useContext(AppContext.Context)
    const { userInfo } = appState
    const [fechaInicial, setFechaInicial] = useState(null)
    const [fechaFinal, setFechaFinal] = useState(null)
    const [listCases, setListCases] = useState([])
    const [totalsCases, setTotalsCases] = useState({})
    const [selectedCardKey, setSelectedCardKey] = useState(null)
    const [globalFilterValue, setGlobalFilterValue] = useState('')
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS }
    })

    const onGlobalFilterChange = (e) => {
        const value = e.target.value
        let _filters = { ...filters }
        _filters['global'].value = value

        setFilters(_filters)
        setGlobalFilterValue(value)

        if (value.trim() === '') {
            setListCases([])
            loadCases()
        }
    }

    // ref para exportar CSV
    const dt = useRef(null)

    const cards = [
        { icon: AutorenewIcon, key: 'NUEVO', label: 'Nuevos', eca_ids: [0] },
        { icon: SettingsSuggestIcon, key: 'EN_PROCESO', label: 'En Proceso', eca_ids: [1] },
        { icon: CheckCircleIcon, key: 'CERRADO', label: 'Cerrados', eca_ids: [100] },
        { icon: ManageAccountsIcon, key: 'ESCALADO', label: 'Escalados', eca_ids: [6, 102, 5] },
        { icon: AccessTimeIcon, key: 'PENDIENTE_DE_USUARIO', label: 'Pendientes', eca_ids: [7, 101] },
        { icon: EventBusyIcon, key: 'EXPIRADO', label: 'Expirados', eca_ids: [8, 9] },
    ]

    //* effects
    useEffect(() => {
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

        loadCases()
        loadTotals()
    }, [])

    const loadCases = async () => {
        showLoader(true)
        try {

            const queryParams = new URLSearchParams({
                idCurrentTest: userInfo.rowCode,
            }).toString()

            const { data, status } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/all_cases?${queryParams}`,
                method: 'GET',
            })

            let casesData = []

            if (status === 'success') {
                if (Array.isArray(data)) {
                    casesData = data
                } else if (data && Array.isArray(data.data)) {
                    casesData = data.data
                } else if (data && Array.isArray(data.cases)) {
                    casesData = data.cases
                }
                setListCases(casesData)
            }
        } catch (error) {
            console.error('Error loading cases:', error)
            setListCases([])
        } finally {
            showLoader(false)
        }
    }

    const loadCasesByDate = async ({ fechaInicio, fechaFin }) => {
        showLoader(true)
        try {
            const { data, status } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/cases_state_date`,
                method: 'POST',
                body: {
                    startDate: fechaInicio,
                    endDate: fechaFin,
                    idCurrentTest: userInfo.rowCode
                }
            })

            if (status === 'success') {
                let casesData = []
                if (Array.isArray(data)) {
                    casesData = data
                } else if (data && Array.isArray(data.data)) {
                    casesData = data.data
                } else if (data && Array.isArray(data.cases)) {
                    casesData = data.cases
                }

                casesData = casesData.map(caso => ({
                    ...caso,
                    estadoCaso: caso.estadoCaso || caso.estado || 'SIN ESTADO'
                }))

                setListCases(casesData)
            } else {
                setListCases([])
            }
        } catch (error) {
            console.error('Error loading cases by state:', error)
            setListCases([])
        } finally {
            showLoader(false)
        }
    }

    const loadCasesByState = async ({ eca_ids = [], fechaInicio, fechaFin }) => {
        showLoader(true)
        try {
            const { data, status } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/cases_state`,
                method: 'POST',
                body: {
                    startDate: fechaInicio,
                    endDate: fechaFin,
                    idState: eca_ids,
                    idCurrentTest: userInfo.rowCode
                }
            })

            if (status === 'success') {
                let casesData = []
                if (Array.isArray(data)) {
                    casesData = data
                } else if (data && Array.isArray(data.data)) {
                    casesData = data.data
                } else if (data && Array.isArray(data.cases)) {
                    casesData = data.cases
                }

                casesData = casesData.map(caso => ({
                    ...caso,
                    estadoCaso: caso.estadoCaso || caso.estado || 'SIN ESTADO'
                }))

                setListCases(casesData)
            } else {
                setListCases([])
            }
        } catch (error) {
            console.error('Error loading cases by state:', error)
            setListCases([])
        } finally {
            showLoader(false)
        }
    }

    const loadTotals = async () => {
        showLoader(true)
        try {
            const allEcaIds = cards.flatMap(card => card.eca_ids)

            const { data, status } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/cases_state_per_category`,
                method: 'POST',
                body: { idState: allEcaIds }
            })

            if (status === 'success' && Array.isArray(data)) {
                // Transformar array a objeto con las claves esperadas
                const estadoIdToKey = {
                    0: 'NUEVO',
                    1: 'EN_PROCESO',
                    100: 'CERRADO',
                    6: 'ESCALADO',
                    102: 'ESCALADO',
                    5: 'ESCALADO',
                    7: 'PENDIENTE_DE_USUARIO',
                    101: 'PENDIENTE_DE_USUARIO',
                    8: 'EXPIRADO',
                    9: 'EXPIRADO',
                }

                // Inicializar objeto de totales
                const totalsObj = {
                    NUEVO: { total: 0, detalles: {} },
                    EN_PROCESO: { total: 0, detalles: {} },
                    CERRADO: { total: 0, detalles: {} },
                    ESCALADO: { total: 0, detalles: {} },
                    PENDIENTE_DE_USUARIO: { total: 0, detalles: {} },
                    EXPIRADO: { total: 0, detalles: {} },
                }

                // Sumar totales agrupados según la correspondencia
                data.forEach(item => {
                    const key = estadoIdToKey[Number(item.estadoId)]
                    if (key) {
                        totalsObj[key].total += item.total
                        totalsObj[key].detalles[item.estadoId] = item.total
                    }
                })

                setTotalsCases(totalsObj)

            }
        } catch (error) {
            console.error('Error loading totals:', error)
            setTotalsCases({})
        } finally {
            showLoader(false)
        }
    }

    const handleClearFilters = () => {
        setSelectedCardKey(null)
        setFechaInicial(null)
        setFechaFinal(null)
        setGlobalFilterValue('')
        loadCases('', null, null, null)
        loadTotals('', null, null, null)
    }

    const handleFiltrarPorEstados = (eca_ids, key) => {

        setSelectedCardKey(key)
        const start = fechaInicial ? formatDate(fechaInicial) : null
        const end = fechaFinal ? formatDate(fechaFinal) : null

        showLoader(true)

        ConsumerAPI({
            url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/cases_state`,
            method: 'POST',
            body: {
                startDate: start,
                endDate: end,
                idState: eca_ids,
                idCurrentTest: userInfo.rowCode
            }
        })
            .then((response) => {
                let casos = []

                if (response && response.data) {

                    casos = Array.isArray(response.data) ? response.data :
                        response.data.data || []
                } else if (Array.isArray(response)) {

                    casos = response
                }

                setListCases(casos)
            })
            .catch(error => {
                console.error('Error en la petición:', error)
                setListCases([])
            })
            .finally(() => {
                showLoader(false)
            })
    }

    const formatDate = (date) => {
        if (!date) return null
        const dateObj = date instanceof Date ? date : new Date(date)
        if (isNaN(dateObj.getTime())) return null

        const year = dateObj.getFullYear()
        const month = String(dateObj.getMonth() + 1).padStart(2, '0')
        const day = String(dateObj.getDate()).padStart(2, '0')

        return `${year}-${month}-${day}`
    }

    //* onClick de filtrar
    const onFilterClick = () => {

        const start = fechaInicial ? formatDate(fechaInicial) : null
        const end = fechaFinal ? formatDate(fechaFinal) : null

        if (selectedCardKey) {
            const eca_ids = cards.find(c => c.key === selectedCardKey)?.eca_ids || []
            loadCasesByState({
                eca_ids,
                fechaInicio: start,
                fechaFin: end,
            })
        } else {
            loadCasesByDate({
                fechaInicio: start,
                fechaFin: end,
            })
        }

        loadTotals()
    }

    const onExportClick = () => {
        dt.current.exportCSV()
    }

    //* header con filtros
    const header = (
        <div className={stylesPage.headerFilters}>
            <Calendar
                value={fechaInicial}
                onChange={(e) => setFechaInicial(e.value)}
                dateFormat="yy-mm-dd"
                placeholder="Fecha inicial"
                showIcon
                className={`${stylesPage.calendar} ${stylesPage.calendarInput}`}
            />
            <Calendar
                value={fechaFinal}
                onChange={(e) => setFechaFinal(e.value)}
                dateFormat="yy-mm-dd"
                placeholder="Fecha final"
                showIcon
                className={`${stylesPage.calendar} ${stylesPage.calendarInput}`}
            />
            <Button
                label="Filtrar"
                onClick={onFilterClick}
                className={stylesPage.btnFilter}
            />
            <Button
                label="Exportar a Excel"
                onClick={onExportClick}
                className={`${stylesPage.btnExport}`}
            />
            <span className={stylesPage.searchWrapper}>
                <InputText
                    value={globalFilterValue}
                    onChange={onGlobalFilterChange}
                    placeholder="Buscar"
                    className={stylesPage.searchInput}
                />
            </span>
            {(selectedCardKey || fechaInicial || fechaFinal || globalFilterValue) && (
                <Button
                    label="Limpiar filtros"
                    onClick={handleClearFilters}
                    className={stylesPage.btnClear}
                    severity="secondary"
                />
            )}
        </div>
    )

    return (

        <section>
            {/* Sección del encabezado. */}
            <div className="section-header">
                {header}
            </div>

            {/* Sección de tarjetas de estado */}
            <div className="section-cards">
                <Grid container spacing={2} sx={{ marginTop: 2 }}>
                    {cards.map((card) => {
                        return (
                            <Grid item xs={12} sm={6} md={4} lg={2} key={card.key}>
                                <div className="card-wrapper">
                                    <StatusCard
                                        {...card}
                                        count={totalsCases[card.key]?.total ?? 0}
                                        detalles={totalsCases[card.key]?.detalles ?? {}}
                                        startDate={fechaInicial}
                                        endDate={fechaFinal}
                                        onClick={() => handleFiltrarPorEstados(card.eca_ids, card.key)}
                                        active={selectedCardKey === card.key}
                                    />
                                </div>
                            </Grid>
                        )
                    })}
                </Grid>
            </div>

            <Divider sx={{ my: 3 }} />

            {/* Sección de la tabla */}
            <div className={stylesPage.dataTableContainer}>
                <div className="dataTableCustom">
                    <DataTable
                        ref={dt}
                        value={listCases}
                        tableStyle={{ width: '100%' }}
                        paginator
                        rows={10}
                        // rowsPerPageOptions={[10, 25, 50]}
                        paginatorTemplate="RowsPerPageDropdown CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink"
                        currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords} casos"
                        dataKey="idCaso"
                        filters={filters}
                        emptyMessage="No hay casos encontrados"
                        globalFilterFields={['idCaso', 'casoMasivo', 'fechaCaso', 'centroNombre', 'usuarioNombre', 'descripcion', 'estadoCaso']}
                    >

                        <Column
                            field="idCaso"
                            header="No."
                            sortable
                            body={(rowData) => (
                                <Link href={`/administrador_casos/periodos/${rowData.idCaso}`}>
                                    {rowData.idCaso}
                                </Link>
                            )}
                        />
                        <Column field="casoMasivo" header="Caso Masivo" />
                        <Column field="fechaCaso" header="Fecha" sortable />
                        <Column field="centroNombre" header="Centro" />
                        <Column field="usuarioNombre" header="Usuario" />
                        <Column field="descripcion" header="Incidencia" />
                        <Column
                            field="estadoCaso"
                            header="Estado"
                            sortable
                            body={(rowData) => {
                                const estado = rowData.estadoCaso?.toUpperCase().trim() || 'SIN ESTADO'
                                let estadoClass = stylesPage.estadoDefault

                                if (estado === 'NUEVO') estadoClass = stylesPage.estadoNuevo
                                else if (estado === 'EN PROCESO') estadoClass = stylesPage.estadoEnProceso
                                else if (estado === 'PENDIENTE DE USUARIO') estadoClass = stylesPage.estadoPendiente
                                else if (estado.includes('ESCALADO')) estadoClass = stylesPage.estadoEscalado
                                else if (estado === 'CERRADO') estadoClass = stylesPage.estadoCerrado
                                else if (estado === 'SOLUCIONADO') estadoClass = stylesPage.estadoSolucionado
                                else if (estado === 'EXPIRADO') estadoClass = stylesPage.estadoExpirado
                                return (
                                    <span className={`${estadoClass} ${stylesPage.estadoBadge}`}>
                                        {estado}
                                    </span>
                                )
                            }}
                        />
                        <Column
                            field="acciones"
                            header="Acciones"
                            body={(rowData) => (
                                <Link href={`/administrador_casos/periodos/${rowData.idCaso}`}>
                                    <ViewIcon />
                                </Link>

                            )}
                        />
                    </DataTable>
                </div>
            </div>
        </section>

    )
}

SupportPage.propTypes = {
    infoPage: PropTypes.object
}

export default SupportPage