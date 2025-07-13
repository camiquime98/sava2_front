'use client'

// React Next
import { useContext, useEffect, useState, useRef } from 'react'
import PropTypes from 'prop-types'
import AppContext from '@/context/appContext'

// Components App SENA
// import SaveRoute from '@/components/protectedRoute/saveRoute'
// import HistorialEnviosComponent from '@/components/shared/mensajeria/HistorialEnviosComponent'
// import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import styles from './contentApp.module.css'

// Prime React
import { Toast } from 'primereact/toast'
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { Calendar } from 'primereact/calendar'
import { Button } from 'primereact/button'
import { InputText } from 'primereact/inputtext'
import { FilterMatchMode } from 'primereact/api'

const ChangeAgentPage  = ({
    infoPage = {
        title: 'Historial de Envios de Campagnas',
        route: '/mensajeria_lotes/campagnas/historial',
        role: 'Mensajería Masiva'
    }
}) => {

    // Context    
    const { changeTitle, showNavbar, changeUserInfo, appState, showLoader } = useContext(AppContext.Context)
    const { userInfo } = appState

    // States
    const toast = useRef(null)
    // const [loading] = useState(false)
    // const [historialEnvios, setHistorialEnvios] = useState([])
    const [fechaInicial, setFechaInicial] = useState(null)
    const [fechaFinal, setFechaFinal] = useState(null)
    const [globalFilterValue, setGlobalFilterValue] = useState('')
    // const [setTotales] = useState({
    //     plantillas: 0,
    //     campanasPendientes: 0,
    //     enviosRealizados: 0
    // })
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS }
    })

    // Effects
    useEffect(() => {
        showLoader(false)
        window.innerWidth <= 1380 ? showNavbar(false) : showNavbar(true)
        changeTitle(infoPage.title)
        // SaveRoute({
        //     routeInfo: infoPage.route,
        //     title: infoPage.title,
        //     role: infoPage.role
        // })
        changeUserInfo({
            ...userInfo,
            role: infoPage.role
        })
    })

    // Methods
    // const showToast = (severity, summary, detail) => {
    //     if (toast.current) {
    //         toast.current.show({
    //             severity,
    //             summary,
    //             detail,
    //             life: 3000
    //         })
    //     }
    // }

    const dt = useRef(null)
    
    const onExportClick = () => {
        dt.current.exportCSV()
    }

    const onGlobalFilterChange = (e) => {
        const value = e.target.value
        let _filters = { ...filters }
        _filters['global'].value = value

        setFilters(_filters)
        setGlobalFilterValue(value)

    }

    const handleClearFilters = () => {

        setFechaInicial(null)
        setFechaFinal(null)
        setGlobalFilterValue('')

    }

    //* onClick de filtrar
    const onFilterClick = () => {

        // const start = fechaInicial ? formatDate(fechaInicial) : null
        // const end = fechaFinal ? formatDate(fechaFinal) : null

    }

    // const loadHistorialEnvios = async (fechaInicial, fechaFinal) => {
    //     try {
    //         const { data, status, message } = await ConsumerAPI({
    //             url: `${process.env.NEXT_PUBLIC_API_URL}/mensajeria_lotes/historial_envios`,
    //             method: 'POST',
    //             body: { 
    //                 fecha_inicial: fechaInicial, 
    //                 fecha_final: fechaFinal,
    //                 usuario_id: userInfo.id 
    //             }
    //         })

    //         if (status === 'error') {
    //             showToast('error', 'Error', message)
    //             return
    //         }

    //         setHistorialEnvios(data.envios || [])
    //         setTotales(prev => ({ ...prev, enviosRealizados: data.total || 0 }))
    //     } catch (error) {
    //         console.error('Error cargando historial de envíos:', error)
    //         showToast('error', 'Error', 'No se pudo cargar el historial de envíos')
    //     }
    // }

    const headerCampagnas = (
        <div className={styles.headerFilters}>
            <Calendar
                value={fechaInicial}
                onChange={(e) => setFechaInicial(e.value)}
                dateFormat="yy-mm-dd"
                placeholder="Fecha inicial"
                showIcon
                className={`${styles.calendar} ${styles.calendarInput}`}
            />
            <Calendar
                value={fechaFinal}
                onChange={(e) => setFechaFinal(e.value)}
                dateFormat="yy-mm-dd"
                placeholder="Fecha final"
                showIcon
                className={`${styles.calendar} ${styles.calendarInput}`}
            />
            <Button
                label="Filtrar"
                onClick={onFilterClick}
                className={styles.btn}
            />
            <Button
                label="Exportar a Excel"
                onClick={onExportClick}
                className={`${styles.btn}`}
            />

            <span className={styles.searchWrapper}>
                <InputText
                    value={globalFilterValue}
                    onChange={onGlobalFilterChange}
                    placeholder="Buscar"
                    className={styles.searchInput}
                />
            </span>
            {( fechaInicial || fechaFinal || globalFilterValue) && (
                <Button
                    label="Limpiar filtros"
                    onClick={handleClearFilters}
                    className={styles.btn}
                    severity="secondary"
                />
            )}
        </div>
    )

    return (
        <>
            <Toast ref={toast} />

            <div className={styles.content}>
                <div className="dataTableCustom">
                    <DataTable 
                        value={''} 
                        tableStyle={{ width: '100%' }} 
                        paginator 
                        rows={10} 
                        dataKey="corr_lotes_id" 
                        header={headerCampagnas} 
                        filters={filters}
                        emptyMessage="No hay historial de campañas encontradas"
                        ref={dt}
                    >
                        <Column 
                            field="corr_lotes_id" 
                            header="ID Campaña" 
                        />
                        <Column 
                            field="email" 
                            header="Email" 
                        />
                        <Column 
                            field="asunto" 
                            header="Asunto" 
                            
                        />
                        <Column 
                            field="estado" 
                            header="Estado" 
                            
                        />
                        <Column 
                            field="fecha_envio" 
                            header="Fecha Envio" 
                            
                        />
                        <Column 
                            header="Acciones" 
                            
                        />
                    </DataTable>
                </div>
            </div>
        </>
    )
}

ChangeAgentPage.propTypes = {
    infoPage: PropTypes.object
}

export default ChangeAgentPage