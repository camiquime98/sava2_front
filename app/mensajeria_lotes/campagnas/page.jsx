'use client'

// React Next
import { useState, useEffect, useContext, useRef } from 'react'
import AppContext from '@/context/appContext'
import PropTypes from 'prop-types'
import Link from 'next/link'

// Prime React
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { Calendar } from 'primereact/calendar'
import { Button } from 'primereact/button'
import { FilterMatchMode } from 'primereact/api'
import { InputText } from 'primereact/inputtext'
import { addLocale, locale } from 'primereact/api'

// Components App SENA
import SaveRoute from '@/components/protectedRoute/saveRoute'
// import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
// import ConsumerAPIFormData from '@/components/shared/consumerAPI/consumerAPIFormData'

// Iconos


// Styles
import styles from './campagnas.module.css'


// Calendario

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

const CampanasPage = ({
    infoPage = {
        title: 'Gestión de Campagnas',
        route: '/mensajeria_lotes/campagnas/historial',
        role: 'Mensajería Masiva'
    }
}) => {
    // Context
    const { changeTitle, showNavbar, showLoader, changeUserInfo, appState } = useContext(AppContext.Context)
    const { userInfo } = appState

    // const toast = useRef(null)
    const [fechaInicial, setFechaInicial] = useState(null)
    const [fechaFinal, setFechaFinal] = useState(null)
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS }
    })
    const [globalFilterValue, setGlobalFilterValue] = useState('')

    // Estados
    // const [loading, setLoading ] = useState(false)
    const dt = useRef(null)
    
    const onExportClick = () => {
        dt.current.exportCSV()
    }

    // const formatDate = (date) => {
    //     if (!date) return null
    //     const dateObj = date instanceof Date ? date : new Date(date)
    //     if (isNaN(dateObj.getTime())) return null

    //     const year = dateObj.getFullYear()
    //     const month = String(dateObj.getMonth() + 1).padStart(2, '0')
    //     const day = String(dateObj.getDate()).padStart(2, '0')

    //     return `${year}-${month}-${day}`
    // }

    const onGlobalFilterChange = (e) => {
        const value = e.target.value
        let _filters = { ...filters }
        _filters['global'].value = value

        setFilters(_filters)
        setGlobalFilterValue(value)

    }
    
    //* onClick de filtrar
    const onFilterClick = () => {

        // const start = fechaInicial ? formatDate(fechaInicial) : null
        // const end = fechaFinal ? formatDate(fechaFinal) : null

    }

    const handleClearFilters = () => {

        setFechaInicial(null)
        setFechaFinal(null)
        setGlobalFilterValue('')

    }

    // Efectos
    useEffect(() => {
        const initPage = async () => {
            try {
                showLoader(true)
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
                await ''
            } catch (error) {
                console.error('Error inicializando la página:', error)
            } finally {
                showLoader(false)
            }
        }

        initPage()
    }, [])

    // Métodos

    // Header con filtros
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
            <Link href="/mensajeria_lotes/campagnas/crear" passHref>
                <Button
                    label="Nueva Campaña"
                    className={`${styles.btn}`}
                />
            </Link>
            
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
            {/* Module Description */}
            
            <div className={styles.moduleDescription}>
                <h1 className={styles.moduleTitle}>Gestión de Campañas de envios masivos.</h1>
                <p className={styles.moduleInfo}>
                    Este módulo permite crear, editar y gestionar camapañas de correo electrónico de mensajería masiva.
                    Las campañas son fundamentales para mantener consistencia en las comunicaciones.
                </p>

                {/* Boton Historial */}
                <div >
                    <Link href="/mensajeria_lotes/campagnas/historial" passHref>
                        <Button
                            label="Historial Campaña"
                            className={`${styles.btn}`}
                        />
                    </Link>                    
                </div>
            </div>


            {/* DataTable */}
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
                        emptyMessage="No hay campañas encontradas"
                        ref={dt}
                    >
                        <Column 
                            field="corr_lotes_id" 
                            header="ID Plantilla" 
                        />
                        <Column 
                            field="fecha" 
                            header="Fecha" 
                        />
                        <Column 
                            field="total_enviado" 
                            header="Enviados" 
                            
                        />
                        <Column 
                            field="total_enviar" 
                            header="Por Enviar" 
                            
                        />
                        <Column 
                            field="asunto" 
                            header="Asunto" 
                            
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

CampanasPage.propTypes = {
    infoPage: PropTypes.object
}

export default CampanasPage