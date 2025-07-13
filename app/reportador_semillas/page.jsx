'use client'

import { useContext, useEffect, useState, useRef } from 'react'
import { FilterMatchMode } from 'primereact/api'
import { InputText } from 'primereact/inputtext'
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { Calendar } from 'primereact/calendar'
import { Button } from 'primereact/button'
import { Dialog } from 'primereact/dialog'
import PropTypes from 'prop-types'
import Link from 'next/link'
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye'
import AppContext from '@/context/appContext'
import SaveRoute from '@/components/protectedRoute/saveRoute'
import SearchIcon from '@mui/icons-material/Search'
import DOMPurify from 'dompurify'
import stylesPage from './contentApp.module.css'

const PageMisSemillas = ({
    infoPage = {
        title: 'Mis semillas reportadas',
        route: '/reportador_semillas',
        role: 'REPORTADOR SEMILLAS'
    }
}) => {
    //* context
    const { changeTitle, showNavbar, changeUserInfo, appState, showLoader } = useContext(AppContext.Context)
    const { userInfo } = appState

    //* state
    const [listRows, setListRows] = useState([])
    const [fechaInicial, setFechaInicial] = useState(null)
    const [fechaFinal, setFechaFinal] = useState(null)
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS }
    })
    const dt = useRef(null)

    //* Modal
    const [selectedItem, setSelectedItem] = useState(null)
    const [modalVisible, setModalVisible] = useState(false)

    const [selectedEstado, setSelectedEstado] = useState(null)

    //* efectos
    useEffect(() => {
        showLoader(true)
        window.innerWidth <= 1380 ? showNavbar(false) : showNavbar(true)
        changeTitle(infoPage.title)
        SaveRoute({ routeInfo: infoPage.route, title: infoPage.title, role: infoPage.role })
        changeUserInfo({ ...userInfo, role: infoPage.role })
        loadRows() // carga inicial
    }, [])

    //* carga filas
    const loadRows = async () => {
        showLoader(true)
        try {
            const userId = userInfo?.id
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/reportador_semillas/mis-semillas/${userId}`)
            const json = await res.json()

            if (json.status === 'success') {
                const formateado = json.data.map(item => ({
                    ticketId: item.ticketId,
                    idCaso: item.idCaso,
                    fecha: new Date(item.fecha).toLocaleDateString('es-CO'),
                    semilla: item.semilla,
                    equipoGestor: item.equipo_gestor,
                    problemaReportado: item.problemaReportado?.replace(/<[^>]+>/g, ''),
                    errorPresentado: item.problemaReportado?.replace(/<[^>]+>/g, ''),
                    estado: item.estado
                }))
                setListRows(formateado)
            } else {
                console.error('Error de API:', json.message)
            }
        } catch (error) {
            console.error('Error cargando semillas:', error)
        }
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

    const onClearFilters = () => {
        setFechaInicial(null)
        setFechaFinal(null)
        setSelectedEstado(null)
        setFilters({
            global: { value: null, matchMode: FilterMatchMode.CONTAINS }
        })
        loadRows()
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
                    value={listRows}
                    tableStyle={{ width: '100%' }}
                    paginator rows={10}
                    dataKey="idCaso"
                    header={header}
                    filters={filters}
                    globalFilterFields={['idCaso', 'semilla', 'equipoGestor', 'problemaReportado', 'estado']}
                    emptyMessage="No se encontraron registros para el período seleccionado..."
                >
                    <Column
                        header="Ticket"
                        body={(rowData) => (
                            <a
                                href={`/reportador_semillas/${rowData.ticketId}`} //
                                style={{ color: '#43a047', textDecoration: 'underline', cursor: 'pointer' }}
                            >
                                {rowData.ticketId}
                            </a>
                        )}
                    />
                    <Column field="idCaso" header="Id_Caso" />
                    <Column field="fecha" header="Fecha" />
                    <Column field="semilla" header="Semilla" />
                    <Column field="equipoGestor" header="Equipo Gestor Escalado" />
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
                            <Link href={`/reportador_semillas/${rowData.ticketId}`} >
                                {<RemoveRedEyeIcon />}
                            </Link>
                        )}
                    />
                </DataTable>
                <Dialog
                    visible={modalVisible}
                    style={{ width: '30vw' }}
                    onHide={() => setModalVisible(false)}
                    modal
                    className={stylesPage.modalPrincipal}
                >
                    {selectedItem && (
                        <div className={stylesPage.modal}>
                            <h4 className={stylesPage.caso}>Caso No. {selectedItem.ticketId} <span className={stylesPage.casoSpan}>/ Semilla: {selectedItem.semilla}</span></h4>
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

PageMisSemillas.propTypes = {
    infoPage: PropTypes.object
}

export default PageMisSemillas