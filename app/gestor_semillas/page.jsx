'use client'

import { useContext, useEffect, useState, useRef } from 'react'
import { FilterMatchMode } from 'primereact/api'
import { InputText } from 'primereact/inputtext'
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { Calendar } from 'primereact/calendar'
import { Dropdown } from 'primereact/dropdown'
import { Button } from 'primereact/button'
import { Dialog } from 'primereact/dialog'
import Link from 'next/link'
import PropTypes from 'prop-types'
import AppContext from '@/context/appContext'
import SaveRoute from '@/components/protectedRoute/saveRoute'
import stylesPage from './contentApp.module.css'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import DOMPurify from 'dompurify'
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye'
import SearchIcon from '@mui/icons-material/Search'

const testPage = ({
    infoPage = {
        title: 'Gestion Semilla | Casos Asignados',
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
    const [selectedEstado, setSelectedEstado] = useState(null)

    // Modal
    const [selectedItem, setSelectedItem] = useState(null)
    const [modalVisible, setModalVisible] = useState(false)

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
            url: `${process.env.NEXT_PUBLIC_API_URL}/gestor_semillas/estados`,
            method: 'GET'
        })
        if (status === 'success') {
            const estadosDisponibles = data.estados
                .filter(({ estadoDisponible }) => estadoDisponible === 'DISPONIBLE')
                .map(({ idEstado, nombreEstado }) => ({
                    value: idEstado,
                    label: nombreEstado
                }))
            setEstadoOptions(estadosDisponibles)
        }
    }

    const onClearFilters = () => {
        setFechaInicial(null)
        setFechaFinal(null)
        setSelectedEstado(null)
        setFilters({
            global: { value: null, matchMode: FilterMatchMode.CONTAINS }
        })
        loadRows()
    }

    //* carga filas (con o sin filtros)
    const loadRows = async (body = {}) => {
        showLoader(true)
        const { data, status, message } = await ConsumerAPI({
            url: `${process.env.NEXT_PUBLIC_API_URL}/gestor_semillas/rows`,
            method: 'POST',
            body: {
                idCurrentTest: userInfo.rowCode,
                fechaInicio: body.fechaInicio,
                userdata: userInfo,
                fechaFin: body.fechaFin,
                estado: body.estado
            }
        })
        if (status === 'error') {
            console.error(message)
            return
        }
        setListRows(data)

        // // Obtener estados únicos
        // const estadosUnicos = [...new Set(data.map(row => row.estado))].sort()
        // setEstadoOptions(estadosUnicos.map(estado => ({ value: estado, label: estado })))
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
            estado: selectedEstado
        })
    }

    //* exportar CSV
    const onExportClick = () => {
        dt.current.exportCSV()
    }

    const showModal = (rowData) => {
        setSelectedItem(rowData)
        setModalVisible(true)
    }

    const actionTemplate = (rowData) => {
        return (
            <Button className={stylesPage.btnHallazgo} label="Ver Hallazgo" icon={<SearchIcon />} onClick={() => showModal(rowData)} />
        )
    }


    // Ordenar por rowCode ascendente (de menor a mayor)
    const sortedRows = [...listRows].sort((a, b) => a.rowCode - b.rowCode)

    //* header con filtros
    const header = (
        <div className={stylesPage.headerFilters}>
            <Calendar
                value={fechaInicial}
                onChange={e => setFechaInicial(e.value)}
                dateFormat="yy-mm-dd"
                placeholder="Fecha inicial"
                showIcon
                className={`${stylesPage.calendar} ${stylesPage.calendarInput}`}
            />
            <Calendar
                value={fechaFinal}
                onChange={e => setFechaFinal(e.value)}
                dateFormat="yy-mm-dd"
                placeholder="Fecha final"
                showIcon
                className={`${stylesPage.calendar} ${stylesPage.calendarInput}`}
            />
            <Dropdown
                value={selectedEstado}
                options={estadoOptions}
                onChange={e => setSelectedEstado(e.value)}
                placeholder="Estado"
                className={`${stylesPage.calendar} ${stylesPage.calendarInput}`}
                appendTo="self"

            />
            <Button
                label="Filtrar"
                onClick={onFilterClick}
                className={stylesPage.btnFilter}
            />
            <Button
                label="Borrar Filtros"
                onClick={onClearFilters}
                className={stylesPage.btnFilter}
            />

            <Button
                label="Exportar a CSV"
                onClick={onExportClick}
                className={`${stylesPage.btnExport}`}
            />
            <span className={stylesPage.searchWrapper}>
                <InputText
                    type="search"
                    onChange={e => setGlobalFilterValue(e.target.value)}
                    placeholder="Buscar..."
                    className={stylesPage.searchInput}
                />
            </span>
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
                    paginator rows={10}
                    rowsPerPageOptions={[5, 10, 25, 50]}
                    dataKey="idCaso"
                    header={header}
                    filters={filters}
                    emptyMessage="No hay Filas encontrados"
                >
                    <Column
                        header="Id Caso"
                        body={rowData => (
                            <Link href={`/gestor_semillas/${rowData.idCaso}`}>
                                {rowData.idCaso}
                            </Link>
                        )}
                    />
                    <Column field="fecha" header="Fecha" />
                    <Column field="nombreSemilla" header="Semilla" />
                    <Column field="equipo" header="Equipo Gestor Escalado" />
                    <Column body={actionTemplate} header="Problema Reportado" />
                    <Column
                        field="estado"
                        header="Estado"
                        body={rowData => {
                            const estado = rowData.estado ? rowData.estado.toUpperCase() : ''

                            let estadoClass = stylesPage.estadoDefault

                            if (estado === 'ABIERTO') estadoClass = stylesPage.estadoNuevo
                            else if (estado === 'ESCALADO') estadoClass = stylesPage.estadoEnProceso
                            else if (estado === 'SOLUCIONADO') estadoClass = stylesPage.estadoCerrado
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
                            <Link href={`/gestor_semillas/${rowData.idCaso}`}>
                                {<RemoveRedEyeIcon />}
                            </Link>
                        )}
                    />
                </DataTable>
                <Dialog
                    visible={modalVisible}
                    style={{ width: '50vw' }}
                    onHide={() => setModalVisible(false)}
                    modal
                    className={stylesPage.modalPrincipal}
                >
                    {selectedItem && (
                        <div className={stylesPage.modal}>
                            <h4 className={stylesPage.caso}>Caso No.{selectedItem.idCaso} <span className={stylesPage.casoSpan}>/ Semilla:{selectedItem.nombreSemilla}</span></h4>
                            <br />
                            <p className={stylesPage.errorDialog}><strong >Error Encontrado</strong></p>
                            <p className={stylesPage.textDialog}>
                                {
                                    DOMPurify.sanitize(
                                        selectedItem.errorPresentado || '',
                                        { ALLOWED_TAGS: [] }
                                    )
                                }
                            </p>
                        </div>
                    )}
                </Dialog>
            </div>
        </div>
    )
}

testPage.propTypes = {
    infoPage: PropTypes.object
}

export default testPage
