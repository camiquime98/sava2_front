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
import RegionalForm from './RegionalForm'

const RegionalesPage = () => {
    const { appState, showNavbar, changeTitle, changeUserInfo, showLoader } = useContext(AppContext.Context)
    const { userInfo } = appState

    const [regionales, setRegionales] = useState([])
    const [departamentos, setDepartamentos] = useState([])
    const [modalVisible, setModalVisible] = useState(false)
    const [modalMode, setModalMode] = useState('create')
    const [selectedRegional, setSelectedRegional] = useState(null)
    const [filters, setFilters] = useState({ global: { value: null, matchMode: FilterMatchMode.CONTAINS } })
    const dt = useRef(null)

    const loadRegionales = async () => {
        showLoader(true)
        const res = await ConsumerAPI({ url: `${process.env.NEXT_PUBLIC_API_URL}/administrador_casos/getAllRegionales`, method: 'GET' })
        console.log('Regionales response: ', res)
        if (res.status === 'success') setRegionales(res.data)
        showLoader(false)
    }

    const loadDepartamentos = async () => {
        const res = await ConsumerAPI({ url: `${process.env.NEXT_PUBLIC_API_URL}/administrador_casos/getDepartamentos`, method: 'GET' })
        if (res.status === 'success') setDepartamentos(res.data)
    }

    useEffect(() => {
        showLoader(true)
        window.innerWidth <= 1380 ? showNavbar(false) : showNavbar(true)
        changeTitle('Administrador Incidencias | Configuración de Regionales')
        SaveRoute({ routeInfo: '/administrador_casos/config-regionales', title: 'Configuración de Regionales', role: 'ADMINISTRADOR REPORTE DE CASOS' })
        changeUserInfo({ ...userInfo, role: 'ADMINISTRADOR REPORTE DE CASOS' })
        loadRegionales()
        loadDepartamentos()
    }, [])

    const openModal = (mode, data = null) => {
        setModalMode(mode)
        setSelectedRegional(data)
        setModalVisible(true)
    }

    const handleSubmit = () => {
        setModalVisible(false)
        setSelectedRegional(null)
        loadRegionales()
    }

    const handleDelete = (regional) => {
        Swal.fire({
            title: 'Eliminar regional?',
            html: `<h3>${regional.reg_nombre}</h3><hr>ID: ${regional.reg_id}`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Eliminar',
            cancelButtonText: 'Cancelar'
        }).then(async result => {
            if (result.isConfirmed) {
                const res = await ConsumerAPI({
                    url: `${process.env.NEXT_PUBLIC_API_URL}/administrador_casos/deleteRegional/${regional.reg_id}`,
                    method: 'DELETE'
                })
                if (res.status === 'success') {
                    Swal.fire({ icon: 'success', title: 'Eliminado', timer: 1500 })
                    loadRegionales()
                }
            }
        })
    }

    const header = () => (
        <div className={stylesPage.filtersContainer}>
            <div className={stylesPage.actionsRow}>
                <Button label="Nueva Regional" icon={<AddIcon />} className={stylesPage.btnNew} onClick={() => openModal('create')} />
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
                    value={Array.isArray(regionales) ? regionales : []}
                    tableStyle={{ width: '100%' }}
                    paginator
                    rows={10}
                    rowsPerPageOptions={[10, 20, 50, 100]}
                    paginatorTemplate="CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
                    currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords} regionales"
                    dataKey="reg_id"
                    emptyMessage="No hay regionales"
                    filters={filters}
                    header={header()}
                >
                    <Column field="reg_id" header="Código de la Regional " sortable />
                    <Column field="reg_nombre" header="Nombre de la Regional " sortable />
                    <Column
                        header="Departamento Ubicación"
                        body={(rowData) => rowData.departamento?.dpt_nombre || 'Sin asignar'}
                    />

                    <Column header="Acciones" body={actionButtons} />
                </DataTable>
            </div>
            <RegionalForm
                isActive={modalVisible}
                onHide={() => setModalVisible(false)}
                onSubmit={handleSubmit}
                initialData={selectedRegional}
                departamentos={departamentos}
                mode={modalMode}
            />
        </div>
    )
}

export default RegionalesPage
