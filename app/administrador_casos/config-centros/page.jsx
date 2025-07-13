'use client'

import { useContext, useEffect, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import AppContext from '@/context/appContext'
import SaveRoute from '@/components/protectedRoute/saveRoute'
import stylesPage from '../contentApp.module.css'
import CentroForm from './CentroForm'
import IconButton from '@mui/material/IconButton'
import Swal from 'sweetalert2'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'

import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { Button } from 'primereact/button'
import { InputText } from 'primereact/inputtext'
import { FilterMatchMode } from 'primereact/api'

import VisibilityIcon from '@mui/icons-material/Visibility'
import EditIcon from '@mui/icons-material/Edit'
import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'

const CentrosPage = ({
    infoPage = {
        title: 'Administrador Incidencias | Configuración de Centros de Formación',
        route: '/administrador_casos/config-centros',
        role: 'ADMINISTRADOR REPORTE DE CASOS'
    }
}) => {
    const { appState, showNavbar, changeTitle, changeUserInfo, showLoader } = useContext(AppContext.Context)
    const { userInfo } = appState

    const [centros, setCentros] = useState([])
    const [modalVisible, setModalVisible] = useState(false)
    const [modalMode, setModalMode] = useState('create')
    const [selectedCentro, setSelectedCentro] = useState(null)
    const dt = useRef(null)
    const [regionales, setRegionales] = useState([])

    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS }
    })

    const loadCentros = async () => {
        showLoader(true)
        const { data, status, message } = await ConsumerAPI({
            url: `${process.env.NEXT_PUBLIC_API_URL}/administrador_casos/getTrainingCenters`,
            method: 'GET'
        })
        showLoader(false)

        if (status === 'error') {
            console.error('Error cargando centros:', message)
            return
        }

        const centrosData = Array.isArray(data?.data) ? data.data : data?.centros || []
        setCentros(centrosData)
    }

    const loadRegionales = async () => {
        const { data, status, message } = await ConsumerAPI({
            url: `${process.env.NEXT_PUBLIC_API_URL}/administrador_casos/getRegionales`,
            method: 'GET'
        })

        if (status === 'error') {
            console.error('Error cargando regionales:', message)
            return
        }

        const regionalesData = Array.isArray(data?.regionales) ? data.regionales : []
        setRegionales(regionalesData)
    }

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

        loadCentros()
        loadRegionales()
    }, [])

    const openModal = (mode, data = null) => {
        setModalMode(mode)
        setSelectedCentro(data)
        setModalVisible(true)
    }

    const handleSubmit = async () => {
        await loadCentros()
        setModalVisible(false)
        setSelectedCentro(null)
    }

    const handleDelete = (centro) => {
        const nombreCentro = centro.cent_nombre || 'Nombre no disponible'
        const idCentro = centro.cent_id

        Swal.fire({
            title: '¿Estás seguro de eliminar el centro?',
            html: `<h3>${nombreCentro}</h3><hr>ID: ${idCentro}`,
            text: 'No podrás revertir esta acción.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: 'var(--text-color-secondary)',
            cancelButtonColor: 'var(--border-color-secondary)',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar',
            focusCancel: true
        }).then(async (result) => {
            if (result.isConfirmed) {
                Swal.fire({
                    title: 'Eliminando centro...',
                    text: 'Espere un momento por favor',
                    icon: 'info',
                    allowOutsideClick: false,
                    showConfirmButton: false,
                    didOpen: () => Swal.showLoading()
                })

                try {
                    const { status } = await ConsumerAPI({
                        url: `${process.env.NEXT_PUBLIC_API_URL}/administrador_casos/deleteTrainingCenters/${idCentro}`,
                        method: 'DELETE'
                    })

                    if (status !== 'success') throw new Error('No se pudo eliminar')

                    await loadCentros()

                    Swal.fire({
                        title: 'Centro eliminado',
                        text: `El centro "${nombreCentro}" ha sido eliminado correctamente.`,
                        icon: 'success',
                        showConfirmButton: false,
                        timer: 2000,
                        timerProgressBar: true
                    })
                } catch (error) {
                    Swal.fire({
                        title: 'Error',
                        text: 'No se pudo eliminar el centro',
                        icon: 'error',
                        showConfirmButton: false,
                        timer: 2000,
                        timerProgressBar: true
                    })
                }
            }
        })
    }

    const actionButtons = (row) => (
        <div className="flex gap-2">
            <IconButton onClick={() => openModal('view', row)} title="Ver">
                <VisibilityIcon />
            </IconButton>
            <IconButton onClick={() => openModal('edit', row)} title="Editar">
                <EditIcon />
            </IconButton>
            <IconButton onClick={() => handleDelete(row)} title="Eliminar">
                <DeleteIcon />
            </IconButton>
        </div>
    )

    const setGlobalFilterValue = (value) => {
        setFilters({
            ...filters,
            global: {
                value: value,
                matchMode: FilterMatchMode.CONTAINS
            }
        })
    }

    const header = () => (
        <div className={stylesPage.filtersContainer}>
            <div className={stylesPage.actionsRow}>
                <Button
                    label="Nuevo Centro"
                    icon={<AddIcon />}
                    className={stylesPage.btnNew}
                    onClick={() => openModal('create')}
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
        </div>
    )

    return (
        <div className={stylesPage.content}>
            <div className={`dataTableCustom ${stylesPage.table}`}>
                <DataTable
                    ref={dt}
                    value={Array.isArray(centros) ? centros : []}
                    tableStyle={{ width: '100%' }}
                    paginator
                    rows={10}
                    rowsPerPageOptions={[5, 10, 20, 50, 100]}
                    paginatorTemplate="CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
                    currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords} centros"
                    dataKey="cent_id"
                    emptyMessage="No hay centros encontrados"
                    header={header()}
                    filters={filters}
                >
                    <Column field="cent_id" header="Código del Centro " sortable />
                    <Column field="cent_nombre" header="Nombre del Centro " sortable />
                    <Column field="regional.reg_nombre" header="Nombre de la Regional " sortable />
                    <Column header="Acciones" body={actionButtons} />
                </DataTable>
            </div>

            <CentroForm
                isActive={modalVisible}
                onHide={() => {
                    setModalVisible(false)
                    setSelectedCentro(null)
                }}
                onSubmit={handleSubmit}
                initialData={selectedCentro}
                regionales={regionales}
                mode={modalMode}
            />
        </div>
    )
}

CentrosPage.propTypes = {
    infoPage: PropTypes.object
}

export default CentrosPage
