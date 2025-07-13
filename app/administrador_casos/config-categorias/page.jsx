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
import CategoriasForm from './CategoriasForm'

const CategoriasCasoPage = () => {
    const { appState, showNavbar, changeTitle, changeUserInfo, showLoader } = useContext(AppContext.Context)
    const { userInfo } = appState

    const [categorias, setCategorias] = useState([])
    const [modalVisible, setModalVisible] = useState(false)
    const [modalMode, setModalMode] = useState('create')
    const [selectedCategoria, setSelectedCategoria] = useState(null)
    const [filters, setFilters] = useState({ global: { value: null, matchMode: FilterMatchMode.CONTAINS } })
    const dt = useRef(null)

    const loadCategorias = async () => {
        showLoader(true)
        const res = await ConsumerAPI({ url: `${process.env.NEXT_PUBLIC_API_URL}/administrador_casos/getCategoriasCaso`, method: 'GET' })
        if (res.status === 'success') setCategorias(res.data)
        showLoader(false)
    }

    useEffect(() => {
        showLoader(true)
        window.innerWidth <= 1380 ? showNavbar(false) : showNavbar(true)
        changeTitle('Administrador Incidencias | Categorías de los Casos')
        SaveRoute({ routeInfo: '/administrador_casos/config-categorias', title: 'Configuración Categorías de los Casos', role: 'ADMINISTRADOR REPORTE DE CASOS' })
        changeUserInfo({ ...userInfo, role: 'ADMINISTRADOR REPORTE DE CASOS' })
        loadCategorias()
    }, [])

    const openModal = (mode, data = null) => {
        setModalMode(mode)
        setSelectedCategoria(data)
        setModalVisible(true)
    }

    const handleSubmit = () => {
        setModalVisible(false)
        setSelectedCategoria(null)
        loadCategorias()
    }

    const handleDelete = (categoria) => {
        Swal.fire({
            title: 'Eliminar categoría?',
            html: `<h3>${categoria.ctc_nombre}</h3><hr>ID: ${categoria.ctc_id}`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Eliminar',
            cancelButtonText: 'Cancelar'
        }).then(async result => {
            if (result.isConfirmed) {
                const res = await ConsumerAPI({
                    url: `${process.env.NEXT_PUBLIC_API_URL}/administrador_casos/deleteCategoriaCaso/${categoria.ctc_id}`,
                    method: 'DELETE'
                })
                if (res.status === 'success') {
                    Swal.fire({ icon: 'success', title: 'Eliminado', timer: 1500 })
                    loadCategorias()
                }
            }
        })
    }

    const header = () => (
        <div className={stylesPage.filtersContainer}>
            <div className={stylesPage.actionsRow}>
                <Button label="Nueva Categoría" icon={<AddIcon />} className={stylesPage.btnNew} onClick={() => openModal('create')} />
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
                    value={Array.isArray(categorias) ? categorias : []}
                    tableStyle={{ width: '100%' }}
                    paginator
                    rows={10}
                    rowsPerPageOptions={[10, 20, 50, 100]}
                    paginatorTemplate="CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
                    currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords} categorías"
                    dataKey="ctc_id"
                    emptyMessage="No hay Categorías registradas"
                    filters={filters}
                    header={header()}
                >
                    <Column field="ctc_id" header="Código de la Categoría " sortable />
                    <Column field="ctc_nombre" header="Nombre de la Categoría " sortable />
                    <Column field="ctc_estado" header="Disponibilidad" />
                    <Column field="ctc_orden" header="Orden ó Prioridad " sortable />
                    <Column header="Acciones" body={actionButtons} />
                </DataTable>
            </div>
            <CategoriasForm
                isActive={modalVisible}
                onHide={() => setModalVisible(false)}
                onSubmit={handleSubmit}
                initialData={selectedCategoria}
                mode={modalMode}
            />
        </div>
    )
}

export default CategoriasCasoPage
