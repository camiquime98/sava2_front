'use client'
import { useContext, useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import AppContext from '@/context/appContext'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import Link from 'next/link'
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { InputText } from 'primereact/inputtext'
import { FilterMatchMode } from 'primereact/api'
import Swal from 'sweetalert2'

// Componentes
import SaveRoute from '@/components/protectedRoute/saveRoute'
import stylesPage from './contentApp.module.css'

// Icons
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import AddIcon from '@mui/icons-material/Add'

const ManageCasesPage = ({
    infoPage = {
        title: 'Gestor Semillas | Listado de Semillas',
        route: '/administrador_semillas',
        role: 'ADMINISTRADOR SEMILLAS'
    }
}) => {

    const { changeTitle, showNavbar, changeUserInfo, appState, showLoader } = useContext(AppContext.Context)
    const { userInfo } = appState

    // Estados
    const [listSemillas, setListSemillas] = useState([])
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS }
    })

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
        loadTeams()


    }, [])

    const loadTeams = async () => {
        const { data, status, message } = await ConsumerAPI({
            url: `${process.env.NEXT_PUBLIC_API_URL}/administrador_semillas/Listado_semillas`,
        })
        if (status === 'error') {
            console.log(message)
            showLoader(false)
            return false
        }
        setListSemillas(data)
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

    const header = () => {
        return (
            <div className={stylesPage.header}>
                <Link href="/administrador_semillas/estado_caso/crear" className={stylesPage.btnNewTeam} > <AddIcon className='small' />Nueva Semilla</Link>
                <span>

                    <InputText className={stylesPage.searchInput} type="search" onChange={(event) => setGlobalFilterValue(event.target.value)} placeholder="Buscar..." />
                </span>
            </div>
        )
    }

    const handleDelete = (idRow) => {
        Swal.fire({
            title: '¿Estas seguro de eliminar el estado de caso semilla?',
            text: 'No podrás revertir los cambios',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: 'var(--text-color-secondary)',
            cancelButtonColor: 'var(--border-color-secondary)',
            confirmButtonText: 'Si, borrar',
            cancelButtonText: 'Cancelar',
            focusCancel: true
        }).then(async (result) => {
            if (result.isConfirmed) {
                Swal.fire({
                    title: 'Eliminando estado caso semilla...',
                    text: 'Espere un momento por favor',
                    icon: 'info',
                    didOpen: () => {
                        Swal.showLoading()
                    },
                    showConfirmButton: false,
                    allowOutsideClick: false,
                    allowEscapeKey: false,
                    allowEnterKey: false,
                    onBeforeOpen: () => {
                        Swal.showLoading()
                    }
                })

                const { status } = await ConsumerAPI({
                    url: `${process.env.NEXT_PUBLIC_API_URL}/administrador_semillas/eliminar_estado_caso/${idRow}`,
                    method: 'DELETE'
                })

                if (status === 'error') {
                    Swal.fire({
                        title: 'Error',
                        text: 'No se pudo eliminar el equipo gestor',
                        icon: 'error',
                        showConfirmButton: false,
                        timer: 2000,
                        timerProgressBar: true
                    })
                    return false
                }

                loadTeams()

                Swal.fire({
                    title: 'Equiop Gestor eliminado',
                    text: 'El equipo gestor se ha eliminado correctamente',
                    icon: 'success',
                    showConfirmButton: false,
                    timer: 2000,
                    timerProgressBar: true
                })
            }
        })
    }

    const renderActions = (idRow) => {
        return (
            <div>
                <Link href={`/administrador_semillas/estado_caso/${idRow}`}>
                    <EditIcon />
                </Link>
                <button className="btn btn-danger" onClick={() => handleDelete(idRow)}>
                    <DeleteIcon />
                </button>
            </div>
        )
    }

    return (
        <div className={stylesPage.content}>
            <div className={`dataTableCustom ${stylesPage.table}`}>
                <DataTable value={listSemillas} tableStyle={{ width: '100%' }} paginator rows={5} dataKey="sem_id" header={header()} filters={filters} rowsPerPageOptions={[5, 10, 20, 30]} emptyMessage="No registros disponibles" >
                    <Column field="sem_programas_prog_id" header="Programa Id" />
                    <Column field="sem_codigo" header="Código Semilla" />
                    <Column field="sem_nombre" header="Nombre Semilla" />
                    <Column field="sem_denominacion" header="Denominación Semilla" />
                    <Column field="sem_url" header="URL Semilla" />
                    <Column field="sem_version" header="Versión Semilla" />
                    <Column field="sem_fecha_creacion" header="Fecha Creación" />
                    <Column field="sem_fecha_publicacion" header="Fecha Publicación" />
                    <Column field="sem_demo_url" header="Demo URL" />
                    <Column field="sem_catalogo" header="Cátalogo" />
                    <Column field="sem_observaciones" header="Observaciones" />
                    <Column field="sem_estado" header="Estado"
                        body={rowData => {

                            const estado = rowData.sem_estado ? rowData.sem_estado : ''
                            let estadoClass = stylesPage.estadoBoton

                            if (estado === 'DISPONIBLE') {
                                estadoClass = stylesPage.estadoBotonDisponible
                            } else if (estado === 'NO DISPONIBLE') {
                                estadoClass = stylesPage.estadoBotonNoDisponible
                            }

                            return (
                                <span className={estadoClass + ' ' + stylesPage.estadoBadge}>
                                    {estado.toUpperCase()}
                                </span>
                            )
                        }} />
                    <Column header="Acciones" body={(rowData) => renderActions(rowData.idEstadoCasoSemilla)} />
                </DataTable>
            </div>
        </div>
    )


}

ManageCasesPage.propTypes = {
    infoPage: PropTypes.object
}

export default ManageCasesPage
