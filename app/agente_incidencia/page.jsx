'use client'

import { useContext, useEffect, useState, useRef } from 'react'
import { FilterMatchMode } from 'primereact/api'
import PropTypes from 'prop-types'
import AppContext from '@/context/appContext'
import SaveRoute from '@/components/protectedRoute/saveRoute'
import stylesPage from './contentApp.module.css'
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import Link from 'next/link'
import { Calendar } from 'primereact/calendar'
import { Button } from 'primereact/button'
import Grid from '@mui/material/Grid'
import AutorenewIcon from '@mui/icons-material/Autorenew'
import SettingsSuggestIcon from '@mui/icons-material/SettingsSuggest'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import EventBusyIcon from '@mui/icons-material/EventBusy'
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts'
import StatusCard from './componentes/StatusCard'
import Divider from '@mui/material/Divider'
import { InputText } from 'primereact/inputtext'
import { addLocale, locale } from 'primereact/api'
import ViewIcon from '@mui/icons-material/Visibility'
import DOMPurify from 'dompurify'
import { useRouter } from 'next/navigation'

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
        title: 'Gestión Incidencias | Listado de Incidencias Abiertas',
        route: '/agente_incidencia',
        role: 'Agente de Incidencia'
    }
}) => {

    //* context
    const { appState, showNavbar, changeTitle, changeUserInfo, showLoader } = useContext(AppContext.Context)
    const { userInfo } = appState
    const [fechaInicial, setFechaInicial] = useState(null)
    const [fechaFinal, setFechaFinal] = useState(null)
    const [listCases, setListCases] = useState([])
    const [totalsCases, setTotalsCases] = useState({})
    const router = useRouter()
    const [selectedCardKey, setSelectedCardKey] = useState(null)
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS }
    })

    const setGlobalFilterValue = (value) => {
        setFilters({
            ...filters,
            global: { value, matchMode: FilterMatchMode.CONTAINS }
        })
    }

    // ref para exportar CSV
    const dt = useRef(null)

    const cards = [
        { icon: AutorenewIcon, key: 'NUEVO', label: 'Nuevos', eca_ids: [0] },
        { icon: SettingsSuggestIcon, key: 'EN_PROCESO', label: 'En Proceso', eca_ids: [1] },
        { icon: CheckCircleIcon, key: 'CERRADO', label: 'Cerrados', eca_ids: [100] },
        { icon: ManageAccountsIcon, key: 'ESCALADO', label: 'Escalados', eca_ids: [6, 102, 5] },
        { icon: AccessTimeIcon, key: 'PENDIENTE_DE_USUARIO', label: 'Pendiente | Solu...', eca_ids: [7, 101] },
        { icon: EventBusyIcon, key: 'EXPIRADO', label: 'Expirados | Anu...', eca_ids: [8, 9] },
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

    const loadCases = async ({ fechaInicio = null, fechaFin = null } = {}) => {
        showLoader(true)
        try {
            const { data, status } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/cases_state_date`,
                method: 'POST',
                body: {
                    startDate: fechaInicio,
                    endDate: fechaFin,
                    idCurrentTest: userInfo.id
                },
                headers: {
                    Authorization: `Bearer ${userInfo?.token}`
                }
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
                casesData = casesData.map(caso => ({
                    ...caso,
                    estadoCaso: caso.estadoCaso || caso.estado || 'SIN ESTADO'
                }))
                setListCases(casesData)
            } else {
                setListCases([])
            }
        } catch (error) {
            console.error('Error loading cases:', error)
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
                },
                headers: {
                    Authorization: `token ${userInfo?.token}`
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
            const start = fechaInicial ? formatDate(fechaInicial) : null
            const end = fechaFinal ? formatDate(fechaFinal) : null

            const { data, status } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/cases_state_per_category`,
                method: 'POST',
                body: {
                    idState: allEcaIds,
                    startDate: start,
                    endDate: end,
                    idCurrentTest: userInfo.id
                },
                headers: {
                    Authorization: `token ${userInfo?.token}`
                }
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
        loadCases({ fechaInicio: null, fechaFin: null })
        loadTotals()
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
            },
            headers: {
                Authorization: `token ${userInfo?.token}`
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
            loadCases({
                fechaInicio: start,
                fechaFin: end,
            })
        }
        loadTotals()
    }

    const onExportClick = () => {
        dt.current.exportCSV({
            selectionOnly: false,
            fieldSeparator: ';',
            exportHeader: true,
            utf8WithBom: true
        })
    }

    //* header con filtros
    const header = (
        <div className={stylesPage.headerFilters}>
            <Calendar
                value={fechaInicial}
                onChange={(e) => setFechaInicial(e.value)}
                dateFormat="dd / mm / yy"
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
                    value={filters.global.value || ''}
                    onChange={e => setGlobalFilterValue(e.target.value)}
                    placeholder="Buscar..."
                    className={stylesPage.searchInput}
                />
            </span>
            {(selectedCardKey || fechaInicial || fechaFinal) && (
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
                    {cards.map(({ key, ...rest }) => (
                        <Grid item xs={12} sm={6} md={4} lg={2} key={key}>
                            <div className="card-wrapper">
                                <StatusCard
                                    {...rest}
                                    count={totalsCases[key]?.total ?? 0}
                                    detalles={totalsCases[key]?.detalles ?? {}}
                                    startDate={fechaInicial}
                                    endDate={fechaFinal}
                                    onClick={() => handleFiltrarPorEstados(rest.eca_ids, key)}
                                    active={selectedCardKey === key}
                                />
                            </div>
                        </Grid>
                    ))}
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
                        rowsPerPageOptions={[10, 25, 50, 100]} // <-- Agregado
                        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                        currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords} casos"
                        dataKey="idCaso"
                        filters={filters}
                        emptyMessage="No hay casos encontrados"
                        globalFilterFields={[
                            'idCaso',            // No.
                            'casoMasivo',        // Caso Masivo
                            'fechaCaso',         // Fecha
                            'centroNombre',      // Centro
                            'usuarioNombre',     // Usuario que Reporto
                            'tipoCasoNombre',    // Tipo
                            'descripcion',       // Incidencia
                            'estadoCaso'         // Estado
                            // ...agrega aquí cualquier otro campo que esté en tus datos y quieras que sea buscable
                        ]}
                    >

                        <Column
                            field="idCaso"
                            header="No."
                            body={(rowData) => (
                                <Link href={`/agente_incidencia/${rowData.idCaso}`}>
                                    {rowData.idCaso}
                                </Link>
                            )}
                        />
                        <Column field="casoMasivo" header="Caso Masivo" />
                        <Column field="fechaCaso" header="Fecha" />
                        <Column field="centroNombre" header="Centro" />
                        <Column field="usuarioNombre" header="Usuario que Reporto" />
                        <Column field="tipoCasoNombre" header="Tipo" />
                        <Column header="Incidencia"
                            body={rowData => {
                                const clean = DOMPurify.sanitize(rowData.descripcion, { ALLOWED_TAGS: [] })
                                return <span>{clean}</span>
                            }}
                        />
                        <Column
                            field="estadoCaso"
                            header="Estado"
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
                                    <>
                                        <span className={`${estadoClass} ${stylesPage.estadoBadge}`}>
                                            {estado}
                                        </span>

                                        {estado === 'ESCALADO A ECOSISTEMA' && (
                                            rowData.tiene_semilla === 1 ? (
                                                <Button
                                                    label={(() => {
                                                        const fechaInicio = new Date(rowData.fechaSemilla)
                                                        const ahora = new Date()

                                                        // Convertimos ambas fechas a UTC para evitar desfases de zona horaria
                                                        const utcInicio = Date.UTC(
                                                            fechaInicio.getFullYear(),
                                                            fechaInicio.getMonth(),
                                                            fechaInicio.getDate(),
                                                            fechaInicio.getHours(),
                                                            fechaInicio.getMinutes(),
                                                            fechaInicio.getSeconds()
                                                        )

                                                        const utcAhora = Date.UTC(
                                                            ahora.getFullYear(),
                                                            ahora.getMonth(),
                                                            ahora.getDate(),
                                                            ahora.getHours(),
                                                            ahora.getMinutes(),
                                                            ahora.getSeconds()
                                                        )

                                                        let totalHoras = Math.floor((utcAhora - utcInicio) / (1000 * 60 * 60))

                                                        // Asegura que nunca sea negativo
                                                        if (totalHoras < 0) totalHoras = 0

                                                        const dias = Math.floor(totalHoras / 24)
                                                        const horas = totalHoras % 24

                                                        return `Lleva ${dias} día(s) con ${horas} hora(s) de trámite!`
                                                    })()}
                                                    size="small"
                                                    className={stylesPage.btnEscalarCaso}
                                                    onClick={() => {
                                                        router.push(`/reportador_semillas/${rowData.scsId}`)
                                                    }}
                                                />
                                            ) : (
                                                <Button
                                                    label="Escalar caso"
                                                    size="small"
                                                    className={stylesPage.btnEscalarCaso}
                                                    onClick={() => {
                                                        router.push(`/reportador_semillas/crear?sop_id=${rowData.idCaso}`)
                                                    }}
                                                />
                                            )
                                        )}
                                    </>
                                )
                            }}
                        />
                        <Column
                            field="acciones"
                            header="Acciones"
                            body={(rowData) => (
                                <Link href={`/agente_incidencia/${rowData.idCaso}`}>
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