'use client'

import { useContext, useEffect, useState, useRef } from 'react'
import { FilterMatchMode } from 'primereact/api'
import { InputText } from 'primereact/inputtext'
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { Calendar } from 'primereact/calendar'
import { Dropdown } from 'primereact/dropdown'
import { Button } from 'primereact/button'
import Link from 'next/link'
import PropTypes from 'prop-types'
import AppContext from '@/context/appContext'
import SaveRoute from '@/components/protectedRoute/saveRoute'
import stylesPage from './contentApp.module.css'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye'
import CalendarTodayIcon from '@mui/icons-material/CalendarToday'
import ScatterPlotIcon from '@mui/icons-material/ScatterPlot'
import FlareIcon from '@mui/icons-material/Flare'
import Diversity2Icon from '@mui/icons-material/Diversity2'
import ApprovalIcon from '@mui/icons-material/Approval'
import GroupsIcon from '@mui/icons-material/Groups'
import PersonIcon from '@mui/icons-material/Person'
import Person4Icon from '@mui/icons-material/Person4'
import TaskAltIcon from '@mui/icons-material/TaskAlt'
import StickyNote2Icon from '@mui/icons-material/StickyNote2'

const testPage = ({
    infoPage = {
        title: 'Reportes | Casos Asignados',
        route: '/reportador_incidencias',
        role: 'GESTOR SEMILLAS'
    }
}) => {
    //* context
    const { changeTitle, showNavbar, changeUserInfo, appState, showLoader } = useContext(AppContext.Context)
    const { userInfo } = appState

    //* state de listado y filtros de búsqueda
    const [listRows, setListRows] = useState([])
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS }
    })

    //* nuevos states para filtros de fecha y estado
    const [fechaInicial, setFechaInicial] = useState(null)
    const [fechaFinal, setFechaFinal] = useState(null)
    const [estadoOptions, setEstadoOptions] = useState([])
    const [familiaOptions, setFamiliaOptions] = useState([])
    const [semillaOptions, setSemillaOptions] = useState([])
    const [programaOptions, setProgramaOptions] = useState([])
    const [equipoGestorOptions, setEquipoGestorOptions] = useState([])
    const [agenteOptions, setAgenteOptions] = useState([])
    const [usuarioOptions, setUsuarioOptions] = useState([])
    const [selectedEstado, setSelectedEstado] = useState(null)
    const [selectedFamilia, setSelectedFamilia] = useState(null)
    const [selectedSemilla, setSelectedSemilla] = useState(null)
    const [selectedPrograma, setSelectedPrograma] = useState(null)
    const [selectedAgente, setSelectedAgente] = useState(null)
    const [selectedGestor, setSelectedGestor] = useState(null)
    const [selectUsuario, setUsuario] = useState(null)
    const [selectIdCasos, setIdCasos] = useState(' ')
    const [selectTicket, setTicket] = useState(' ')

    // ref para exportar CSV
    const dt = useRef(null)

    //* efectos
    useEffect(() => {
        showLoader(true)
        window.innerWidth <= 1380 ? showNavbar(false) : showNavbar(true)
        changeTitle(infoPage.title)
        SaveRoute({ routeInfo: infoPage.route, title: infoPage.title, role: infoPage.role })
        changeUserInfo({ ...userInfo, role: infoPage.role })
        loadEstados()
        loadRows()  // carga inicial

    }, [])

    //* carga opciones de estado desde API (ajusta ruta si es otra)
    const loadEstados = async () => {
        const { status, data } = await ConsumerAPI({
            url: `${process.env.NEXT_PUBLIC_API_URL}/gestor_semillas/estadosCasos`,
            method: 'GET',

        })
        if (status === 'success' && data?.estado) {
            const estadosFiltrados = data.estado
                .filter(estado => estado.estadoCaso === 'DISPONIBLE')
                .map(({ idEstado, nombreEstado }) => ({
                    value: idEstado,
                    label: nombreEstado
                }))

            setEstadoOptions(estadosFiltrados)

            const semillaFiltrado = data.semilla
                .map(({ semilla }) => ({
                    value: semilla,
                    label: semilla
                }))

            setSemillaOptions(semillaFiltrado)

            const familiaFiltrado = data.familia
                .map(({ idFamilia, Familia }) => ({
                    value: idFamilia,
                    label: Familia
                }))

            setFamiliaOptions(familiaFiltrado)

            const programaFiltrado = data.programa
                .map(({ idPrograma, Programa }) => ({
                    value: idPrograma,
                    label: Programa
                }))

            setProgramaOptions(programaFiltrado)

            const gestoresFiltrado = data.equipoGestor
                .map(({ idGestor, Gestor }) => ({
                    value: idGestor,
                    label: Gestor
                }))

            setEquipoGestorOptions(gestoresFiltrado)

            const agenteFiltrado = data.agente
                .map(({ idUsuario, nombre }) => ({
                    value: idUsuario,
                    label: nombre
                }))

            setAgenteOptions(agenteFiltrado)

            const usuarioFiltrado = data.usuario
                .map(({ idUsuario, nombreUsuario }) => ({
                    value: idUsuario,
                    label: nombreUsuario
                }))

            setUsuarioOptions(usuarioFiltrado)
        }
    }
    const onClearFilters = () => {
        setFechaInicial(null)
        setFechaFinal(null)
        setSelectedEstado(null)
        setSelectedFamilia(null)
        setSelectedSemilla(null)
        setSelectedPrograma(null)
        setSelectedAgente(null)
        setSelectedGestor(null)
        setUsuario(null)
        setIdCasos(' ')
        setTicket(' ')
        setFilters({
            global: { value: null, matchMode: FilterMatchMode.CONTAINS }
        })
        loadRows()
    }


    //* carga filas (con o sin filtros)
    const loadRows = async (body = {}) => {
        showLoader(true)
        const { data, status, message } = await ConsumerAPI({
            url: `${process.env.NEXT_PUBLIC_API_URL}/gestor_semillas/total_rows`,
            method: 'POST',
            body: {
                idCurrentTest: userInfo.rowCode,
                fechaInicio: body.fechaInicio,
                fechaFin: body.fechaFin,
                estado: body.estado,
                familia: body.familia,
                semilla: body.semilla,
                programa: body.programa,
                gestor: body.gestor,
                agente: body.agente,
                idcaso: body.idcaso,
                usuario: body.usuario,
                ticket: body.ticket
            }
        })
        if (status === 'error') {
            console.error(message)
            return
        }
        setListRows(data)
        showLoader(false)

    }

    //* búsqueda global
    const setGlobalFilterValue = (value) => {
        setFilters({
            ...filters,
            global: { value, matchMode: FilterMatchMode.CONTAINS }
        })
    }

    //* onClick de filtrar
    const onFilterClick = () => {
        loadRows({
            fechaInicio: fechaInicial ? fechaInicial.toISOString().split('T')[0] : null,
            fechaFin: fechaFinal ? fechaFinal.toISOString().split('T')[0] : null,
            estado: selectedEstado,
            familia: selectedFamilia,
            semilla: selectedFamilia,
            programa: selectedPrograma,
            gestor: selectedGestor,
            agente: selectedAgente,
            idcaso: selectIdCasos,
            usuario: selectUsuario,
            ticket: selectTicket
        })
    }

    //* exportar CSV
    const onExportClick = () => {
        dt.current.exportCSV()
    }

    // Ordenar por rowCode ascendente (de menor a mayor)
    const sortedRows = [...listRows].sort((a, b) => a.rowCode - b.rowCode)

    //* header con filtros
    const header = (
        <div className={stylesPage.filtersContainer}>
            <div className={stylesPage.gridFilters}>
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <CalendarTodayIcon sx={{ fontSize: 15 }} />
                        <span className={stylesPage.tituloFiltro} >Fecha Inicial</span>
                    </span>
                    <Calendar
                        value={fechaInicial}
                        onChange={e => setFechaInicial(e.value)}
                        dateFormat="yy-mm-dd"
                        placeholder="Fecha inicial"
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput} ${stylesPage.calendarInputDate}`}
                    />
                </div>
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <CalendarTodayIcon sx={{ fontSize: 15 }} />
                        <span className={stylesPage.tituloFiltro} >Fecha Fin</span>
                    </span>
                    <Calendar
                        editable="true"
                        value={fechaFinal}
                        onChange={e => setFechaFinal(e.value)}
                        dateFormat="yy-mm-dd"
                        placeholder="Fecha final"
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput} ${stylesPage.calendarInputDate}`}
                    />
                </div>


                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <ScatterPlotIcon sx={{ fontSize: 15 }} />
                        <span className={stylesPage.tituloFiltro} >Estado</span>
                    </span>
                    <Dropdown
                        appendTo="self"

                        editable="true"
                        value={selectedEstado}
                        options={estadoOptions}
                        onChange={e => setSelectedEstado(e.value)}
                        placeholder="Seleccionar estado"
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput}`}
                    />
                </div>
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <FlareIcon sx={{ fontSize: 15 }} />
                        <span className={stylesPage.tituloFiltro} >Semilla</span>
                    </span>
                    <Dropdown
                        appendTo="self"

                        editable="true"
                        value={selectedSemilla}
                        options={semillaOptions}
                        onChange={e => setSelectedSemilla(e.value)}
                        placeholder="Seleccionar semilla"
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput}`}
                    />
                </div>
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <Diversity2Icon sx={{ fontSize: 15 }} />
                        <span className={stylesPage.tituloFiltro} >Familia</span>
                    </span>
                    <Dropdown
                        appendTo="self"

                        editable="true"
                        value={selectedFamilia}
                        options={familiaOptions}
                        onChange={e => setSelectedFamilia(e.value)}
                        placeholder="Seleccionar familia"
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput}`}
                    />
                </div>
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <ApprovalIcon sx={{ fontSize: 15 }} />
                        <span className={stylesPage.tituloFiltro} >Programa</span>
                    </span>
                    <Dropdown
                        appendTo="self"

                        editable="true"
                        value={selectedPrograma}
                        options={programaOptions}
                        onChange={e => setSelectedPrograma(e.value)}
                        placeholder="Seleccionar programa"
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput}`}
                    />
                </div>
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <GroupsIcon sx={{ fontSize: 15 }} />
                        <span className={stylesPage.tituloFiltro} >Equipo Gestor</span>
                    </span>
                    <Dropdown
                        appendTo="self"

                        editable="true"
                        value={selectedGestor}
                        options={equipoGestorOptions}
                        onChange={e => setSelectedGestor(e.value)}
                        placeholder="Seleccionar equipo"
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput}`}
                    />
                </div>
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <PersonIcon sx={{ fontSize: 15 }} />
                        <span className={stylesPage.tituloFiltro} >Agente</span>
                    </span>
                    <Dropdown
                        appendTo="self"

                        editable="true"
                        value={selectedAgente}
                        options={agenteOptions}
                        onChange={e => setSelectedAgente(e.value)}
                        placeholder="Seleccionar agente"
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput}`}
                    />
                </div>
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <Person4Icon sx={{ fontSize: 15 }} />
                        <span className={stylesPage.tituloFiltro} >Usuario</span>
                    </span>
                    <Dropdown
                        appendTo="self"

                        editable="true"
                        value={selectUsuario}
                        options={usuarioOptions}
                        onChange={e => setUsuario(e.value)}
                        placeholder="Seleccionar usuario"
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput}`}
                    />
                </div>
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <TaskAltIcon sx={{ fontSize: 15 }} />
                        <span className={stylesPage.tituloFiltro} >Id Casos</span>
                    </span>
                    <InputText
                        type="search"
                        value={selectIdCasos}
                        onChange={e => setIdCasos(e.target.value)}
                        placeholder=" Ej: 4212,4233"
                    />
                </div>
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <StickyNote2Icon sx={{ fontSize: 15 }} />
                        <span className={stylesPage.tituloFiltro} >Ticket</span>
                    </span>
                    <InputText
                        type="search"
                        value={selectTicket}
                        onChange={e => setTicket(e.target.value)}
                        placeholder=" Ej: 15344,12312"
                    />
                </div>
            </div>

            <div className={stylesPage.actionsRow}>
                <Button label="Filtrar" onClick={onFilterClick} className={stylesPage.btnFilter} />
                <Button label="Borrar Filtros" onClick={onClearFilters} className={stylesPage.btnFilter} />
                <Button label="Exportar a CSV" onClick={onExportClick} className={stylesPage.btnExport} />
                <span className={stylesPage.searchWrapper}>
                    <InputText
                        type="search"
                        onChange={e => setGlobalFilterValue(e.target.value)}
                        placeholder="Buscar..."
                        className={stylesPage.searchInput}
                    />
                </span>
            </div>
        </div>


    )

    //* renderizado
    return (
        <div className={stylesPage.content}>
            <div className="dataTableCustom">
                <DataTable
                    ref={dt}
                    value={sortedRows}
                    tableStyle={{ width: '100%' }}
                    paginator
                    rows={10}                             // valor inicial
                    rowsPerPageOptions={[5, 10, 20, 30]}
                    dataKey="idCaso"
                    header={header}
                    filters={filters}
                    emptyMessage="No hay Filas encontrados"
                >
                    <Column
                        header="No."
                        body={rowData => (
                            <Link href={`/gestor_semillas/${rowData.idCaso}`} >
                                {rowData.idCaso}
                            </Link>
                        )}
                    />
                    <Column field="fecha" header="Fecha Atención" />
                    <Column
                        field="gestor"
                        header="Datos Agente"
                        body={
                            rowData => (
                                <div>
                                    <small> <strong>Nombre:</strong> {rowData.agente}</small><br />
                                    <small><strong>Ticket:</strong> {rowData.ticket}</small><br />
                                </div>
                            )
                        }
                    />
                    <Column
                        field="gestor"
                        header="Datos Semilla"
                        body={
                            rowData => (
                                <div>
                                    <small> <strong>Familia:</strong> {rowData.familia.toLowerCase()}.</small><br />
                                    <small><strong>Url Semilla:</strong> {rowData.urlSemilla}</small><br />
                                    <small><strong>Programa:</strong> {rowData.programa.toLowerCase()}</small><br />
                                </div>
                            )
                        }
                    />
                    <Column
                        field="gestor"
                        header="Soporte Asignado"
                        body={
                            rowData => (
                                <div>
                                    <small> <strong>Nombre:</strong> {rowData.gestor}.</small><br />
                                    <small><strong>Equipo:</strong> {rowData.equipo.toLowerCase()}</small><br />
                                    <small><strong>Fecha Cierre:</strong> {rowData.fechaCierre}</small><br />
                                </div>
                            )
                        }
                    />
                    <Column
                        field="estado"
                        header="Estado"
                        body={rowData => {
                            const estado = rowData.estado ? rowData.estado.toUpperCase() : ''

                            let estadoClass = stylesPage.estadoDefault

                            if (estado === 'ABIERTO') estadoClass = stylesPage.estadoNuevo
                            else if (estado.startsWith('ESCALADO')) estadoClass = stylesPage.estadoEscalado
                            else if (estado === 'SOLUCIONADO') estadoClass = stylesPage.estadoSolucionado
                            return (
                                <span className={estadoClass + ' ' + stylesPage.estadoBadge}>
                                    {estado}
                                </span>
                            )
                        }}
                    />
                    <Column
                        header="Acciones"
                        body={rowData => (
                            <Link href={`/gestor_semillas/${rowData.idCaso}`} >
                                {<RemoveRedEyeIcon />}
                            </Link>
                        )}
                    />
                </DataTable>
            </div>
        </div>
    )
}

testPage.propTypes = {
    infoPage: PropTypes.object
}

export default testPage
