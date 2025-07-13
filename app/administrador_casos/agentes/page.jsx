'use client'

import { useContext, useEffect, useState } from 'react'
import Highcharts from 'highcharts'
import HighchartsReact from 'highcharts-react-official'
import PropTypes from 'prop-types'
import Link from 'next/link'
import AppContext from '@/context/appContext'
import SaveRoute from '@/components/protectedRoute/saveRoute'

/* prime react components */
import { Card } from 'primereact/card'
import { Button } from 'primereact/button'
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { InputText } from 'primereact/inputtext'
import { FilterMatchMode } from 'primereact/api'
import { Calendar } from 'primereact/calendar'

/* components */
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'

/* icons */
import FilterAltIcon from '@mui/icons-material/FilterAlt'
import ViewIcon from '@mui/icons-material/Visibility'

/* styles */
import styles from '../contentApp.module.css'

const AgentesCasesPage = ({
    infoPage = {
        title: 'Administrador Incidencias | Resumen de Casos por Agente',
        route: '/administrador_casos/agentes',
        role: 'ADMINISTRADOR REPORTE DE CASOS'
    }
}) => {
    const { changeTitle, showNavbar, changeUserInfo, appState, showLoader } = useContext(AppContext.Context)
    const { userInfo } = appState

    const [listCases, setListCases] = useState([])
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS }
    })

    // Obtener fecha actual
    const today = new Date()

    // Crear el primer día del mes actual
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)

    // Estado de fechas
    const [startDate, setStartDate] = useState(firstDayOfMonth)
    const [endDate, setEndDate] = useState(today)

    const [chartData, setChartData] = useState(null)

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
            url: `${process.env.NEXT_PUBLIC_API_URL}/administrador_casos/getSummaryCasesAgent`,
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
        generateChart(data)
        showLoader(false)
    }

    const generateChart = (data) => {
        const grouped = data.reduce((acc, item) => {
            acc[item.agente] = (acc[item.agente] || 0) + 1
            return acc
        }, {})

        const chartOptions = {
            chart: {
                type: 'column'
            },
            title: {
                text: 'Casos por Agente'
            },
            xAxis: {
                categories: Object.keys(grouped),
                title: { text: 'Agente' }
            },
            yAxis: {
                min: 0,
                title: { text: 'Cantidad de Casos' }
            },
            series: [{
                name: 'Casos',
                data: Object.values(grouped)
            }]
        }

        setChartData(chartOptions)
    }

    const setGlobalFilterValue = (value) => {
        setFilters({
            ...filters,
            global: {
                value,
                matchMode: FilterMatchMode.CONTAINS
            }
        })
    }

    const header = () => (
        <div className="table-header">
            <InputText type="search" onChange={(e) => setGlobalFilterValue(e.target.value)} placeholder="Buscar..." />
        </div>
    )

    const renderActions = (casoId) => (
        <div>
            <Link href={`/administrador_casos/${casoId}`}><ViewIcon /></Link>
        </div>
    )

    return (
        <div className={styles.container}>

            <Card className={styles.card}>
                <div className={styles.cardBody}>
                    <div className={styles.filtersContainer}>
                        <div className={styles.fieldContainer}>
                            <label className={styles.fieldLabel}>Desde</label>
                            <Calendar
                                value={startDate}
                                onChange={(e) => setStartDate(e.value)}
                                showIcon
                                dateFormat="yy-mm-dd"
                                className="w-full border-none calendar-icon-custom"
                                inputClassName="py-2 px-2 w-full text-black" />
                        </div>
                        <div className={styles.fieldContainer}>
                            <label className={styles.fieldLabel}>Hasta</label>
                            <Calendar
                                value={endDate}
                                onChange={(e) => setEndDate(e.value)}
                                showIcon
                                dateFormat="yy-mm-dd"
                                className="w-full border-none calendar-icon-custom"
                                inputClassName="py-2 px-2 w-full text-black" />
                        </div>
                        <div className={styles.buttonContainer}>
                            <Button
                                label='Aplicar Filtros'
                                onClick={loadCases}
                                className={styles.filterButton} 
                            >
                                <FilterAltIcon style={{ color: '#fff' }} />
                            </Button>
                        </div>
                    </div>
                </div>
            </Card>

            
            <div className={styles.tableContainer}>
                <div className="dataTableCustom mb-5">
                    <DataTable
                        value={listCases}
                        tableStyle={{ width: '100%' }}
                        paginator rows={10}
                        dataKey="sop_fecha"
                        header={header()}
                        filters={filters}
                        emptyMessage="No hay información registrada para el rango de fechas seleccionadas..."
                    >
                        <Column field="agente" header="Agente de Soporte" />
                        <Column field="centro" header="Centro de Formación" />
                        <Column field="tipoVinculacion" header="Vinculación" />
                        <Column field="emailInstitucional" header="Correo" />
                        <Column field="casoId" header="Caso" />
                        <Column header="Acciones" body={(rowData) => renderActions(rowData.casoId)} />
                    </DataTable>
                </div>
            </div>

            <Card className={styles.card}>
                <div className={styles.cardBody}>
                    <div className={styles.chartContainer}>
                        {chartData && (
                            <div className="card p-4 shadow-md bg-white">
                                <HighchartsReact highcharts={Highcharts} options={chartData} />
                            </div>
                        )}
                    </div>
                </div>
            </Card>

        </div>
    )
}

AgentesCasesPage.propTypes = {
    infoPage: PropTypes.object
}

export default AgentesCasesPage
