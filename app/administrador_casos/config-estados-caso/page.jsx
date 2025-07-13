'use client'

import { useContext, useEffect, useRef, useState } from 'react'
import AppContext from '@/context/appContext'
import SaveRoute from '@/components/protectedRoute/saveRoute'
import stylesPage from '../contentApp.module.css'
import Swal from 'sweetalert2'

import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { Button } from 'primereact/button'
import { InputText } from 'primereact/inputtext'
import { FilterMatchMode } from 'primereact/api'
import IconButton from '@mui/material/IconButton'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import VisibilityIcon from '@mui/icons-material/Visibility'
import DeleteIcon from '@mui/icons-material/Delete'

import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import EstadoCasoForm from './EstadoCasoForm'

const EstadosCasoPage = () => {
    const { appState, showNavbar, changeTitle, changeUserInfo, showLoader } = useContext(AppContext.Context)
    const { userInfo } = appState

    const [estados, setEstados] = useState([])
    const [modalVisible, setModalVisible] = useState(false)
    const [modalMode, setModalMode] = useState('create')
    const [selectedEstado, setSelectedEstado] = useState(null)
    const [filters, setFilters] = useState({ global: { value: null, matchMode: FilterMatchMode.CONTAINS } })
    const dt = useRef(null)

    const loadEstados = async () => {
        showLoader(true)
        const res = await ConsumerAPI({ url: `${process.env.NEXT_PUBLIC_API_URL}/administrador_casos/getEstadosCaso`, method: 'GET' })
        if (res.status === 'success') setEstados(res.data)
        showLoader(false)
    }

    useEffect(() => {
        showLoader(true)
        window.innerWidth <= 1380 ? showNavbar(false) : showNavbar(true)
        changeTitle('Administrador Incidencias | Estados del Caso')
        SaveRoute({ routeInfo: '/administrador_casos/config-estados-caso', title: 'Configuración Estados del Caso', role: 'ADMINISTRADOR REPORTE DE CASOS' })
        changeUserInfo({ ...userInfo, role: 'ADMINISTRADOR REPORTE DE CASOS' })
        loadEstados()
    }, [])

    const openModal = (mode, data = null) => {
        setModalMode(mode)
        setSelectedEstado(data)
        setModalVisible(true)
    }

    const handleSubmit = () => {
        setModalVisible(false)
        setSelectedEstado(null)
        loadEstados()
    }

    const handleDelete = (estado) => {
        Swal.fire({
            title: 'Eliminar estado?',
            html: `<h3>${estado.eca_nombre}</h3><hr>ID: ${estado.eca_id}`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Eliminar',
            cancelButtonText: 'Cancelar'
        }).then(async result => {
            if (result.isConfirmed) {
                const res = await ConsumerAPI({
                    url: `${process.env.NEXT_PUBLIC_API_URL}/administrador_casos/deleteEstadoCaso/${estado.eca_id}`,
                    method: 'DELETE'
                })
                if (res.status === 'success') {
                    Swal.fire({ icon: 'success', title: 'Eliminado', timer: 1500 })
                    loadEstados()
                }
            }
        })
    }

    const header = () => (
        <div className={stylesPage.filtersContainer}>
            <div className={stylesPage.actionsRow}>
                <Button label="Nuevo Estado" icon={<AddIcon />} className={stylesPage.btnNew} onClick={() => openModal('create')} />
                <span className={stylesPage.searchWrapper}>
                    <InputText
                        type="search"
                        onChange={e => setFilters({ ...filters, global: { value: e.target.value, matchMode: FilterMatchMode.CONTAINS } })}
                        placeholder="Buscar..."
                        className={stylesPage.searchInput}
                    />
                </span>
            </div>
        </div>
    )

    const actionButtons = (row) => (
        <div className="flex gap-2">
            <IconButton onClick={() => openModal('view', row)}><VisibilityIcon /></IconButton>
            <IconButton onClick={() => openModal('edit', row)}><EditIcon /></IconButton>
            <IconButton onClick={() => handleDelete(row)}><DeleteIcon /></IconButton>
        </div>
    )

    return (
        <div className={stylesPage.content}>
            <div className={`dataTableCustom ${stylesPage.table}`}>
                <DataTable
                    ref={dt}
                    value={Array.isArray(estados) ? estados : []}
                    tableStyle={{ width: '100%' }}
                    paginator
                    rows={10}
                    rowsPerPageOptions={[10, 20, 50, 100]}
                    paginatorTemplate="CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
                    currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords} estados"
                    dataKey="eca_id"
                    emptyMessage="No hay estados registrados"
                    filters={filters}
                    header={header()}
                >
                    <Column field="eca_id" header="Código del Estado " sortable />
                    <Column field="eca_nombre" header="Nombre del Estado " sortable />
                    <Column field="eca_estado" header="Disponibilidad" />
                    <Column field="eca_tipo_estado" header="Condición del Caso" />
                    <Column field="eca_orden" header="Orden ó Prioridad " sortable />
                    <Column header="Acciones" body={actionButtons} />
                </DataTable>
            </div>
            <EstadoCasoForm
                isActive={modalVisible}
                onHide={() => setModalVisible(false)}
                onSubmit={handleSubmit}
                initialData={selectedEstado}
                mode={modalMode}
            />
        </div>
    )
}

export default EstadosCasoPage
