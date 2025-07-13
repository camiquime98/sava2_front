'use client'

import { useState, useEffect, useContext } from 'react'
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { InputText } from 'primereact/inputtext'
import { FilterMatchMode } from 'primereact/api'
import PropTypes from 'prop-types'
import Link from 'next/link'
import AppContext from '@/context/appContext'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import stylesPage from './mainPage.module.css'
import SaveRoute from '@/components/protectedRoute/saveRoute'
import LoupeIcon from '@mui/icons-material/Loupe'
import FilterComponent from '@/components/shared/casesFilter/filterComponent'
import { useSearchParams } from 'next/navigation'


const ManageSupportCasesPage = ({
    infoPage = {
        title: 'Listado de Casos Asignados de Soporte',
        route: '/soporte_casos/casos_asignados',
        role: 'Soporte Casos'
    }
}) => {
    // Consts
    const IS_ASSIGNED = true
    //* context
    const { changeTitle, showNavbar, changeUserInfo, appState, showLoader } = useContext(AppContext.Context)
    const { userInfo } = appState
    const searchParams = useSearchParams()
    //* states
    const [listSupportCases, setListSupportCases] = useState([])
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS }
    })

    //* effects
    useEffect(() => {
        //* load init page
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
        loadSupportCases()
       
    }, [])


    //* methods
    const loadSupportCases = async () => {
        const queryParams = new URLSearchParams(searchParams).toString()
        const { data, status, message } = await ConsumerAPI({
            url: `${process.env.NEXT_PUBLIC_API_URL}/soporte/casos/soporte_casos_asignados?${queryParams}`,
            method: 'POST',
            body: {isAssigned: IS_ASSIGNED}
        })

        if (status === 'error') {
            console.log(message)
            showLoader(false)
            return false
        }

        const normalizedData = data.map((caso) => {
            const datosUsuario = `${caso.datosUsuario.nombre} ${caso.datosUsuario.apellido} - ${caso.datosUsuario.num_doc}`
            const centro = `${caso.regional} - ${caso.centro.id} - ${caso.centro.nombre}`
            const incidencia = `${caso.tipoIncidencia} - ${caso.tipoFuncionalidad}`
            return {
                id: caso.id,
                tipoIncidencia: incidencia,
                datosUsuario,
                fecha: caso.fecha,
                descripcion: caso.descripcion,
                centro,
                estado: caso.estado
            }
        })

        setListSupportCases(normalizedData)
        showLoader(false)
    }



    const setGlobalFilterValue = (value) => {
        setFilters({
            ...filters,
            global: {
                value: value,
                matchMode: FilterMatchMode.CONTAINS
            }
        })
    }


    //* renders
    const header = () => {
        return (
            <div className="table-header">
                <InputText type="search" onChange={(event) => setGlobalFilterValue(event.target.value)} placeholder="Buscar..." />
            </div>
        )
    }

    const renderActions = (idRow) => {
        return (
            <div className={stylesPage.linkContainer}>
                <Link className={stylesPage.link} href={`/soporte_casos/${idRow}`}>
                    <LoupeIcon style={{ fontSize: '2rem' }} />
                </Link>
            </div>
        )
    }

    

    return (
        <>
            <div className={stylesPage.filterModule}>
                <FilterComponent setListSupportCases={setListSupportCases} isAssigned={IS_ASSIGNED}/> 
            </div>
            <div className={stylesPage.content} style={{ display: 'flex', flexDirection: 'column' }}>
                
        
                <div className="dataTableCustom">
                    <DataTable
                        value={listSupportCases}
                        tableStyle={{ width: '100%' }}
                        paginator
                        rows={10}

                        dataKey="id"
                        header={header()}
                        filters={filters}
                
                        emptyMessage="No hay casos de soporte encontrados"
                    >
                        <Column header="ID" field="id" />
                        <Column header="Tipo" field="tipoIncidencia" />
                        <Column header="Estado del caso" field="estado" />
                        <Column header="Usuario" field="datosUsuario" />
                        <Column header="Fecha del Problema" field="fecha" />
                        <Column header="Descripcion" body={(rowData) => (
                            <span className={stylesPage.descripcionColumna}>
                                {rowData.descripcion}
                            </span>
                        )} />   
                        <Column header="Centro de formación" field="centro" body={(rowData) => (
                            <span style={{fontSize: '10px'}}>
                                {rowData.centro}
                            </span>
                        )} />
                        <Column header="Acciones" body={(rowData) => renderActions(rowData.id)} />
                    </DataTable>
                </div>
            </div>
        </>
    )
}

ManageSupportCasesPage.propTypes = {
    infoPage: PropTypes.object
}

export default ManageSupportCasesPage