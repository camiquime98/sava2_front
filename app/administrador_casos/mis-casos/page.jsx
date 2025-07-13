'use client'

import { useContext, useEffect, useState, useRef } from 'react'
import { FilterMatchMode } from 'primereact/api'
import PropTypes from 'prop-types'
import AppContext from '@/context/appContext'
import stylesPage from '../contentApp.module.css'

import SaveRoute from '@/components/protectedRoute/saveRoute'
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import Link from 'next/link'
import { addLocale, locale } from 'primereact/api'
import ViewIcon from '@mui/icons-material/Visibility'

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
        title: 'Administrador Incidencias | Listado de Casos por Atender',
        route: '/administrador_casos/mis-casos',
        role: 'ADMINISTRADOR REPORTE DE CASOS'
    }
}) => {

    //* context
    const { appState, showNavbar, changeTitle, changeUserInfo, showLoader } = useContext(AppContext.Context)
    const { userInfo } = appState
    const [listCases, setListCases] = useState([])
    const [filters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS }
    })

    // ref para exportar CSV
    const dt = useRef(null)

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
    }, [])

    const loadCases = async () => {
        showLoader(true)
        try {

            const queryParams = new URLSearchParams({
                idCurrentTest: userInfo.rowCode,
            }).toString()

            const { data, status } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/administrador_casos/getMyCases?${queryParams}`,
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

    return (

        <section>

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
                                <Link href={`/administrador_casos/mis-casos/${rowData.idCaso}`}>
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
                                <Link href={`/administrador_casos/mis-casos/${rowData.idCaso}`}>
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