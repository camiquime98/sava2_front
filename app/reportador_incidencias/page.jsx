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
import DOMPurify from 'dompurify'
import ViewIcon from '@mui/icons-material/Visibility'


const testPage = ({
    infoPage = {
        title: 'Lista de Casos Reportados.',
        route: '/reportador_incidencias',
        role: 'REPORTADOR INCIDENCIAS LMS'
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

    // ref para exportar CSV
    const dt = useRef(null)

    //* efectos
    useEffect(() => {
        showLoader(true)
        window.innerWidth <= 1380 ? showNavbar(false) : showNavbar(true)
        changeTitle(infoPage.title)
        SaveRoute({ routeInfo: infoPage.route, title: infoPage.title, role: infoPage.role })
        changeUserInfo({ ...userInfo, role: infoPage.role })

        console.log('userInfo:', userInfo)

        loadEstados()
        loadRows()  // carga inicial
    }, [])

    //* carga opciones de estado desde API (ajusta ruta si es otra)
    const loadEstados = async () => {
        const { status, data } = await ConsumerAPI({
            url: `${process.env.NEXT_PUBLIC_API_URL}/reportador_incidencias/estados`,
            method: 'GET'
        })
        if (status === 'success') {
            setEstadoOptions(data.map(({ code, name }) => ({ value: code, label: name })))
        }
    }

    //* carga filas (con o sin filtros)
    const loadRows = async (body = {}) => {
        showLoader(true)
        const { data, status, message } = await ConsumerAPI({
            url: `${process.env.NEXT_PUBLIC_API_URL}/reportador_incidencias/rows`,
            method: 'POST',
            body: {
                idCurrentTest: userInfo.id,
                fechaInicio: body.fechaInicio,
                fechaFin: body.fechaFin,
                estado: body.estado
            }
        })
        showLoader(false)
        if (status === 'error') {
            console.error(message)
            return
        }
        setListRows(data)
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
            />
            <Button
                label="Filtrar"
                onClick={onFilterClick}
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
                    dataKey="rowCode"
                    header={header}
                    filters={filters}
                    emptyMessage="No hay Filas encontrados"
                >
                    <Column
                        header="No."
                        body={rowData => (
                            <Link href={`/reportador_incidencias/${rowData.rowCode}`}>
                                {rowData.rowCode}
                            </Link>
                        )}
                    />



                    <Column field="fecha" header="Fecha" />
                    <Column field="tipoCaso" header="Tipo de caso" />
                    <Column
                        header="Incidencia"
                        body={rowData => {
                            const clean = DOMPurify.sanitize(rowData.incidencia, { ALLOWED_TAGS: [] })
                            return <span>{clean}</span>
                        }}
                    />
                    <Column
                        field="estado"
                        header="Estado"
                        body={rowData => {
                            const estado = rowData.estado ? rowData.estado.toUpperCase() : ''

                            let estadoClass = stylesPage.estadoDefault

                            if (estado === 'NUEVO') estadoClass = stylesPage.estadoNuevo
                            else if (estado === 'EN PROCESO') estadoClass = stylesPage.estadoEnProceso
                            else if (estado === 'PENDIENTE DE USUARIO') estadoClass = stylesPage.estadoPendiente
                            else if (estado.startsWith('ESCALADO')) estadoClass = stylesPage.estadoEscalado
                            else if (estado === 'CERRADO') estadoClass = stylesPage.estadoCerrado
                            else if (estado === 'SOLUCIONADO') estadoClass = stylesPage.estadoSolucionado
                            else if (estado === 'EXPIRADO') estadoClass = stylesPage.estadoExpirado

                            return (
                                <span className={estadoClass + ' ' + stylesPage.estadoBadge}>
                                    {estado}
                                </span>
                            )
                        }}
                    />
                    <Column
                        field="acciones"
                        header="Acciones"
                        body={(rowData) => (
                            <Link href={`/reportador_incidencias/${rowData.rowCode}`}>
                                <ViewIcon />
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
