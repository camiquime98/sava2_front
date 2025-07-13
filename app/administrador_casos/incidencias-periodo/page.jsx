'use client'

import { useContext, useEffect, useState, useRef } from 'react'
import { FilterMatchMode } from 'primereact/api'
import { InputText } from 'primereact/inputtext'
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { Calendar } from 'primereact/calendar'
import { Dropdown } from 'primereact/dropdown'
import { MultiSelect } from 'primereact/multiselect'
import { Button } from 'primereact/button'
import { Toast } from 'primereact/toast'
import { Dialog } from 'primereact/dialog'

// Componentes
import Link from 'next/link'
import PropTypes from 'prop-types'
import AppContext from '@/context/appContext'
import SaveRoute from '@/components/protectedRoute/saveRoute'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import Swal from 'sweetalert2'

// Estilos
import stylesPage from '../contentApp.module.css'

// Iconos MUI
import CalendarTodayIcon from '@mui/icons-material/CalendarToday'
import ScatterPlotIcon from '@mui/icons-material/ScatterPlot'
import PersonIcon from '@mui/icons-material/Person'
import BusinessIcon from '@mui/icons-material/Business'
import TaskAltIcon from '@mui/icons-material/TaskAlt'
import StickyNote2Icon from '@mui/icons-material/StickyNote2'
import BuildIcon from '@mui/icons-material/Build'
import CategoryIcon from '@mui/icons-material/Category'
import DescriptionIcon from '@mui/icons-material/Description'
import BadgeIcon from '@mui/icons-material/Badge'
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye'
import SaveIcon from '@mui/icons-material/Save'
import FolderIcon from '@mui/icons-material/Folder'
import DeleteIcon from '@mui/icons-material/Delete'
import CloseIcon from '@mui/icons-material/Close'

const IncidenciasPeriodoPage = ({
    infoPage = {
        title: 'Administrador Incidencias | Listado de Casos por Periodo',
        route: '/administrador_casos/incidencias-periodo',
        role: 'ADMINISTRADOR REPORTE DE CASOS'
    }
}) => {
    const toast = useRef(null)
    const dt = useRef(null)

    //* context
    const { changeTitle, showNavbar, changeUserInfo, appState, showLoader } = useContext(AppContext.Context)
    const { userInfo } = appState

    //* state de listado y filtros de búsqueda
    const [cases, setCases] = useState([])
    const [isLoadingCases, setIsLoadingCases] = useState(false)
    // const [isLoadingMasterData, setIsLoadingMasterData] = useState(false)
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS }
    })

    // Estados para filtros (estructura original)
    const [currentFilters, setCurrentFilters] = useState({
        idCaso: '',
        usuario: '',
        ficha: '',
        escalado: '',
        centroFormacion: null,
        agente: null,
        descripcion: '',
        nota: '',
        fechaInicial: null,
        fechaFinal: null,
        tipoCaso: null,
        herramienta: null,
        estado: [],
        algunEstado: []
    })

    // Estados para datos maestros (estructura original)
    const [masterData, setMasterData] = useState({
        centros: [],
        agentes: [],
        tiposCaso: [],
        herramientas: [],
        estados: []
    })

    // Estados para filtros guardados
    const [savedFilters, setSavedFilters] = useState([])
    const [selectedSavedFilter, setSelectedSavedFilter] = useState(null)
    const [showSaveFilterModal, setShowSaveFilterModal] = useState(false)
    const [filterName, setFilterName] = useState('')
    const [isSavingFilter, setIsSavingFilter] = useState(false)

    //* effects (lógica original restaurada)
    useEffect(() => {
        const initializePage = async () => {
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

            // Cargar datos iniciales
            await loadMasterData()
            await loadSavedFilters()

            // Establecer fechas por defecto y cargar casos iniciales
            await setDefaultDateFiltersAndLoadCases()

            showLoader(false)
        }

        initializePage()
    }, [])

    //* Funciones auxiliares para formatear datos (lógica original)
    const formatHerramientas = (tiposCasoData) => {
        const herramientasUnicas = new Map()

        tiposCasoData.forEach(tipo => {
            if (!herramientasUnicas.has(tipo.herramienta_id)) {
                herramientasUnicas.set(tipo.herramienta_id, {
                    value: tipo.herramienta_id,
                    label: tipo.herramienta,
                    id: tipo.herramienta_id,
                    nombre: tipo.herramienta
                })
            }
        })

        return Array.from(herramientasUnicas.values()).sort((a, b) => a.label.localeCompare(b.label))
    }

    const formatTiposCaso = (tiposCasoData) => {
        return tiposCasoData.map(tipo => ({
            value: tipo.id,
            label: tipo.nombre,
            id: tipo.id,
            nombre: tipo.nombre,
            herramienta_id: tipo.herramienta_id,
            herramienta: tipo.herramienta
        })).sort((a, b) => a.label.localeCompare(b.label))
    }

    const formatCentros = (centrosData) => {
        return centrosData.map(centro => ({
            value: centro.cen_id || centro.id,
            label: `${centro.reg_nombre || centro.regional} / ${centro.cen_nombre || centro.nombre}`,
            id: centro.cen_id || centro.id,
            nombre: centro.cen_nombre || centro.nombre,
            regional: centro.reg_nombre || centro.regional
        })).sort((a, b) => a.label.localeCompare(b.label))
    }

    const formatAgentes = (agentesData) => {
        return agentesData.map(agente => ({
            value: agente.usr_id || agente.id,
            label: `${agente.usr_nombre || agente.nombre} ${agente.usr_apellido || agente.apellido}`,
            id: agente.usr_id || agente.id,
            nombre: agente.usr_nombre || agente.nombre,
            apellido: agente.usr_apellido || agente.apellido
        })).sort((a, b) => a.label.localeCompare(b.label))
    }

    const formatEstados = (estadosData) => {
        return estadosData.map(estado => ({
            value: estado.code || estado.id,
            label: estado.name || estado.nombre,
            id: estado.code || estado.id,
            nombre: estado.name || estado.nombre
        }))
    }

    //* Establecer fechas por defecto y cargar casos iniciales (lógica original)
    const setDefaultDateFiltersAndLoadCases = async () => {
        const currentDate = new Date()
        const startOfYear = new Date(currentDate.getFullYear(), 0, 1)

        const defaultFilters = {
            ...currentFilters,
            fechaInicial: startOfYear,
            fechaFinal: currentDate
        }

        setCurrentFilters(defaultFilters)

        // Cargar casos iniciales con las fechas por defecto
        await loadCases(defaultFilters)
    }

    //* Cargar datos maestros (lógica original)
    const loadMasterData = async () => {
        // setIsLoadingMasterData(true)
        try {
            const [centrosRes, agentesRes, tiposRes, estadosRes] = await Promise.all([
                ConsumerAPI({
                    url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/incidencias-periodo/centros`,
                    method: 'GET'
                }),
                ConsumerAPI({
                    url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/incidencias-periodo/agentes`,
                    method: 'GET'
                }),
                ConsumerAPI({
                    url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/incidencias-periodo/tipos-caso`,
                    method: 'GET'
                }),
                ConsumerAPI({
                    url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/incidencias-periodo/estados`,
                    method: 'GET'
                })
            ])

            // Procesar tipos de caso (que incluye herramientas)
            let tiposCasoData = []
            let herramientasData = []

            if (tiposRes.status === 'success' && tiposRes.data) {
                tiposCasoData = formatTiposCaso(tiposRes.data)
                herramientasData = formatHerramientas(tiposRes.data)
            }

            setMasterData({
                centros: centrosRes.status === 'success' ? formatCentros(centrosRes.data || []) : [],
                agentes: agentesRes.status === 'success' ? formatAgentes(agentesRes.data || []) : [],
                tiposCaso: tiposCasoData,
                herramientas: herramientasData,
                estados: estadosRes.status === 'success' ? formatEstados(estadosRes.data || []) : []
            })
        } catch (error) {
            console.error('Error cargando datos maestros:', error)
            toast.current?.show({
                severity: 'error',
                summary: 'Error',
                detail: 'Error cargando datos del sistema',
                life: 5000
            })
        } finally {
            // setIsLoadingMasterData(false)
        }
    }

    //* Cargar filtros guardados
    const loadSavedFilters = async () => {
        try {
            const response = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/incidencias-periodo/filtros-guardados`,
                method: 'GET'
            })

            if (response.status === 'success') {
                setSavedFilters(response.data || [])
            }
        } catch (error) {
            console.error('Error cargando filtros guardados:', error)
        }
    }

    //* Seleccionar filtro guardado
    const handleFilterSelect = async (savedFilter) => {
        if (!savedFilter) {
            setSelectedSavedFilter(null)
            return
        }

        try {
            const parsedFilters = JSON.parse(savedFilter.fil_query || '{}')

            // Convertir fechas de string a Date si existen
            if (parsedFilters.fechaInicial) {
                parsedFilters.fechaInicial = new Date(parsedFilters.fechaInicial)
            }
            if (parsedFilters.fechaFinal) {
                parsedFilters.fechaFinal = new Date(parsedFilters.fechaFinal)
            }

            setCurrentFilters(parsedFilters)
            await loadCases(parsedFilters)

            toast.current?.show({
                severity: 'success',
                summary: 'Filtro aplicado',
                detail: `Se aplicó el filtro "${savedFilter.fil_nombre}"`,
                life: 3000
            })
        } catch (error) {
            console.error('Error aplicando filtro guardado:', error)
            toast.current?.show({
                severity: 'error',
                summary: 'Error',
                detail: 'Error aplicando el filtro guardado',
                life: 5000
            })
        }
    }

    //* Guardar filtro
    const handleFilterSave = async () => {
        if (!filterName.trim()) {
            toast.current?.show({
                severity: 'warn',
                summary: 'Nombre requerido',
                detail: 'Debe ingresar un nombre para el filtro',
                life: 3000
            })
            return
        }

        setIsSavingFilter(true)
        try {
            const response = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/incidencias-periodo/filtros-guardados`,
                method: 'POST',
                body: {
                    nombre: filterName.trim(),
                    filtros: JSON.stringify(currentFilters)
                }
            })

            if (response.status === 'success') {
                await loadSavedFilters() // Recargar lista de filtros guardados
                setShowSaveFilterModal(false)
                setFilterName('')

                toast.current?.show({
                    severity: 'success',
                    summary: 'Filtro guardado',
                    detail: `El filtro "${filterName}" se guardó correctamente`,
                    life: 3000
                })
            } else {
                throw new Error(response.message || 'Error guardando filtro')
            }
        } catch (error) {
            console.error('Error guardando filtro:', error)
            toast.current?.show({
                severity: 'error',
                summary: 'Error',
                detail: 'Error guardando el filtro',
                life: 5000
            })
        } finally {
            setIsSavingFilter(false)
        }
    }

    //* Eliminar filtro guardado
    const handleFilterDelete = async (filterId) => {
        try {
            Swal.fire({
                title: '¿Eliminar filtro?',
                text: '¿Está seguro que desea eliminar este filtro guardado?',
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#d33',
                cancelButtonColor: '#3085d6',
                confirmButtonText: 'Sí, eliminar',
                cancelButtonText: 'Cancelar'
            }).then(async (result) => {
                if (result.isConfirmed) {
                    const response = await ConsumerAPI({
                        url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/incidencias-periodo/filtros-guardados/${filterId}`,
                        method: 'DELETE'
                    })

                    if (response.status === 'success') {
                        await loadSavedFilters()
                        setSelectedSavedFilter(null)

                        toast.current?.show({
                            severity: 'success',
                            summary: 'Filtro eliminado',
                            detail: 'El filtro se eliminó correctamente',
                            life: 3000
                        })
                    } else {
                        throw new Error(response.message || 'Error eliminando filtro')
                    }
                }
            })
        } catch (error) {
            console.error('Error eliminando filtro:', error)
            toast.current?.show({
                severity: 'error',
                summary: 'Error',
                detail: 'Error eliminando el filtro',
                life: 5000
            })
        }
    }

    //* Verificar si hay filtros aplicados para habilitar el botón de guardar
    const hasFiltersToSave = () => {
        return Object.values(currentFilters).some(value => {
            if (Array.isArray(value)) {
                return value.length > 0
            }
            return value !== null && value !== undefined && value !== ''
        })
    }

    //* Preparar opciones para dropdown de filtros guardados
    const savedFiltersOptions = [
        { label: 'Filtros guardados', value: null },
        ...savedFilters.map(filter => ({
            label: filter.fil_nombre,
            value: filter,
            data: filter
        }))
    ]
    const loadCases = async (filters = currentFilters, page = 0, pageSize = 10) => {
        setIsLoadingCases(true)
        try {
            // Preparar parámetros de consulta
            const queryParams = new URLSearchParams()

            Object.entries(filters).forEach(([key, value]) => {
                if (value !== null && value !== undefined && value !== '') {
                    if (Array.isArray(value) && value.length > 0) {
                        value.forEach(item => queryParams.append(`${key}[]`, item))
                    } else if (value instanceof Date) {
                        queryParams.append(key, value.toISOString().split('T')[0])
                    } else {
                        queryParams.append(key, value)
                    }
                }
            })

            queryParams.append('page', page)
            queryParams.append('pageSize', pageSize)

            const response = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/incidencias-periodo/casos?${queryParams}`,
                method: 'GET'
            })

            if (response.status === 'success') {
                setCases(response.data.casos || [])
                setCases(response.data.casos || [])
            } else {
                throw new Error(response.message || 'Error cargando casos')
            }
        } catch (error) {
            console.error('Error cargando casos:', error)
            toast.current?.show({
                severity: 'error',
                summary: 'Error',
                detail: 'Error cargando los casos',
                life: 5000
            })
            setCases([])
        } finally {
            setIsLoadingCases(false)
        }
    }

    //* Aplicar filtros (lógica original)
    const handleApplyFilters = async (filters) => {
        setCurrentFilters(filters)
        await loadCases(filters)
    }

    //* Limpiar filtros (lógica original)
    const handleClearFilters = async (clearedFilters) => {
        setCurrentFilters(clearedFilters)
        await loadCases(clearedFilters)
    }

    //* Manejar cambio de filtros (lógica original)
    const handleFiltersChange = (newFilters) => {
        setCurrentFilters(newFilters)
    }

    //* Búsqueda global
    const setGlobalFilterValue = (value) => {
        setFilters({
            ...filters,
            global: { value, matchMode: FilterMatchMode.CONTAINS }
        })
    }

    //* Exportar CSV
    const onExportClick = () => {
        if (cases.length === 0) {
            toast.current?.show({
                severity: 'warn',
                summary: 'Sin datos',
                detail: 'No hay datos para exportar',
                life: 3000
            })
            return
        }
        dt.current.exportCSV()
    }

    //* Filtrar tipos de caso según herramienta seleccionada
    const getFilteredTiposCaso = () => {
        if (!currentFilters.herramienta) {
            return []
        }
        return masterData.tiposCaso.filter(tipo => tipo.herramienta_id === currentFilters.herramienta)
    }

    //* Template para limpiar HTML
    const stripHtmlAndTruncate = (html, maxLength = 200) => {
        if (!html) return ''
        const textOnly = html.replace(/<[^>]*>/g, '')
        return textOnly.length > maxLength ? textOnly.substring(0, maxLength) + '...' : textOnly
    }

    //* Header con filtros (usando nuevo diseño visual)
    const header = (
        <div className={stylesPage.filtersContainer}>
            <div className={stylesPage.gridFilters}>
                {/* Filtros Guardados - Primera fila */}
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <FolderIcon sx={{ fontSize: 16 }} />
                        <span className={stylesPage.tituloFiltro}>Filtros</span>
                    </span>
                    <Dropdown
                        value={selectedSavedFilter}
                        options={savedFiltersOptions}
                        onChange={e => {
                            setSelectedSavedFilter(e.value)
                            if (e.value) {
                                handleFilterSelect(e.value)
                            }
                        }}
                        placeholder="Filtros guardados"
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput}`}
                        disabled={isLoadingCases}
                    />
                </div>

                {/* Botón eliminar filtro (solo si hay uno seleccionado) */}
                {selectedSavedFilter && (
                    <div className="p-inputgroup">
                        <span className={stylesPage.filterBox}>
                            <DeleteIcon sx={{ fontSize: 16 }} />
                            <span className={stylesPage.tituloFiltro}>Eliminar</span>
                        </span>
                        <Button
                            label="Eliminar Filtro"
                            onClick={() => handleFilterDelete(selectedSavedFilter.fil_id)}
                            className={stylesPage.btnFilter}
                            disabled={isLoadingCases}
                            severity="danger"
                        />
                    </div>
                )}

                {/* Fecha Inicial */}
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <CalendarTodayIcon sx={{ fontSize: 16 }} />
                        <span className={stylesPage.tituloFiltro}>Fecha Inicial</span>
                    </span>
                    <Calendar
                        value={currentFilters.fechaInicial}
                        onChange={e => handleFiltersChange({ ...currentFilters, fechaInicial: e.value })}
                        dateFormat="yy-mm-dd"
                        placeholder="Fecha inicial"
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput} ${stylesPage.calendarInputDate}`}
                        disabled={isLoadingCases}
                    />
                </div>

                {/* Fecha Final */}
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <CalendarTodayIcon sx={{ fontSize: 16 }} />
                        <span className={stylesPage.tituloFiltro}>Fecha Final</span>
                    </span>
                    <Calendar
                        value={currentFilters.fechaFinal}
                        onChange={e => handleFiltersChange({ ...currentFilters, fechaFinal: e.value })}
                        dateFormat="yy-mm-dd"
                        placeholder="Fecha final"
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput} ${stylesPage.calendarInputDate}`}
                        disabled={isLoadingCases}
                    />
                </div>

                {/* ID Caso */}
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <TaskAltIcon sx={{ fontSize: 16 }} />
                        <span className={stylesPage.tituloFiltro}>ID Caso</span>
                    </span>
                    <InputText
                        value={currentFilters.idCaso}
                        onChange={e => handleFiltersChange({ ...currentFilters, idCaso: e.target.value })}
                        placeholder="Ingrese ID del caso"
                        className={stylesPage.searchInputFilter}
                        disabled={isLoadingCases}
                    />
                </div>

                {/* Usuario */}
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <PersonIcon sx={{ fontSize: 16 }} />
                        <span className={stylesPage.tituloFiltro}>Usuario</span>
                    </span>
                    <InputText
                        value={currentFilters.usuario}
                        onChange={e => handleFiltersChange({ ...currentFilters, usuario: e.target.value })}
                        placeholder="Documento o nombre"
                        className={stylesPage.searchInputFilter}
                        disabled={isLoadingCases}
                    />
                </div>

                {/* Ficha */}
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <BadgeIcon sx={{ fontSize: 16 }} />
                        <span className={stylesPage.tituloFiltro}>Ficha</span>
                    </span>
                    <InputText
                        value={currentFilters.ficha}
                        onChange={e => handleFiltersChange({ ...currentFilters, ficha: e.target.value })}
                        placeholder="Número de ficha"
                        className={stylesPage.searchInputFilter}
                        disabled={isLoadingCases}
                    />
                </div>

                {/* Ticket Escalado */}
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <StickyNote2Icon sx={{ fontSize: 16 }} />
                        <span className={stylesPage.tituloFiltro}>Ticket</span>
                    </span>
                    <InputText
                        value={currentFilters.escalado}
                        onChange={e => handleFiltersChange({ ...currentFilters, escalado: e.target.value })}
                        placeholder="Ticket escalado"
                        className={stylesPage.searchInputFilter}
                        disabled={isLoadingCases}
                    />
                </div>

                {/* Centro */}
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <BusinessIcon sx={{ fontSize: 16 }} />
                        <span className={stylesPage.tituloFiltro}>Centro</span>
                    </span>
                    <Dropdown
                        value={currentFilters.centroFormacion}
                        options={[{ label: 'TODOS', value: null }, ...masterData.centros]}
                        onChange={e => handleFiltersChange({ ...currentFilters, centroFormacion: e.value })}
                        placeholder="Seleccionar centro"
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput}`}
                        disabled={isLoadingCases}
                        filter
                        showClear
                    />
                </div>

                {/* Agente */}
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <PersonIcon sx={{ fontSize: 16 }} />
                        <span className={stylesPage.tituloFiltro}>Agente</span>
                    </span>
                    <Dropdown
                        value={currentFilters.agente}
                        options={[{ label: 'TODOS', value: null }, ...masterData.agentes]}
                        onChange={e => handleFiltersChange({ ...currentFilters, agente: e.value })}
                        placeholder="Seleccionar agente"
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput}`}
                        disabled={isLoadingCases}
                        filter
                        showClear
                    />
                </div>

                {/* Herramienta */}
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <BuildIcon sx={{ fontSize: 16 }} />
                        <span className={stylesPage.tituloFiltro}>Herramienta</span>
                    </span>
                    <Dropdown
                        value={currentFilters.herramienta}
                        options={[{ label: 'TODOS', value: null }, ...masterData.herramientas]}
                        onChange={e => handleFiltersChange({ ...currentFilters, herramienta: e.value, tipoCaso: null })}
                        placeholder="Seleccionar herramienta"
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput}`}
                        disabled={isLoadingCases}
                        filter
                        showClear
                    />
                </div>

                {/* Tipo Caso */}
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <CategoryIcon sx={{ fontSize: 16 }} />
                        <span className={stylesPage.tituloFiltro}>Tipo Caso</span>
                    </span>
                    <Dropdown
                        value={currentFilters.tipoCaso}
                        options={[{ label: 'TODOS', value: null }, ...getFilteredTiposCaso()]}
                        onChange={e => handleFiltersChange({ ...currentFilters, tipoCaso: e.value })}
                        placeholder={currentFilters.herramienta ? 'Seleccionar tipo' : 'Primero seleccione herramienta'}
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput}`}
                        disabled={!currentFilters.herramienta || isLoadingCases}
                        filter
                        showClear
                    />
                </div>

                {/* Descripción */}
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <DescriptionIcon sx={{ fontSize: 16 }} />
                        <span className={stylesPage.tituloFiltro}>Descripción</span>
                    </span>
                    <InputText
                        value={currentFilters.descripcion}
                        onChange={e => handleFiltersChange({ ...currentFilters, descripcion: e.target.value })}
                        placeholder="Texto en descripción"
                        className={stylesPage.searchInputFilter}
                        disabled={isLoadingCases}
                    />
                </div>

                {/* Texto en Nota */}
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <StickyNote2Icon sx={{ fontSize: 16 }} />
                        <span className={stylesPage.tituloFiltro}>Nota</span>
                    </span>
                    <InputText
                        value={currentFilters.nota}
                        onChange={e => handleFiltersChange({ ...currentFilters, nota: e.target.value })}
                        placeholder="Texto en notas"
                        className={stylesPage.searchInputFilter}
                        disabled={isLoadingCases}
                    />
                </div>

                {/* Estado Actual */}
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <ScatterPlotIcon sx={{ fontSize: 16 }} />
                        <span className={stylesPage.tituloFiltro}>Estado</span>
                    </span>
                    <MultiSelect
                        value={currentFilters.estado}
                        options={masterData.estados}
                        onChange={e => handleFiltersChange({ ...currentFilters, estado: e.value })}
                        placeholder="Estados actuales"
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput}`}
                        disabled={isLoadingCases}
                        filter
                        maxSelectedLabels={2}
                        selectedItemsLabel="{0} estados"
                    />
                </div>

                {/* Algún Estado */}
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <ScatterPlotIcon sx={{ fontSize: 16 }} />
                        <span className={stylesPage.tituloFiltro}>Algún Estado</span>
                    </span>
                    <MultiSelect
                        value={currentFilters.algunEstado}
                        options={masterData.estados}
                        onChange={e => handleFiltersChange({ ...currentFilters, algunEstado: e.value })}
                        placeholder="En algún momento"
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput}`}
                        disabled={isLoadingCases}
                        filter
                        maxSelectedLabels={2}
                        selectedItemsLabel="{0} estados"
                    />
                </div>
            </div>

            <div className={stylesPage.actionsRow}>
                <Button
                    label="Filtrar"
                    onClick={() => handleApplyFilters(currentFilters)}
                    className={stylesPage.btnFilter}
                    loading={isLoadingCases}
                />
                <Button
                    label="Limpiar Filtros"
                    onClick={() => {
                        const currentDate = new Date()
                        const startOfYear = new Date(currentDate.getFullYear(), 0, 1)
                        const clearedFilters = {
                            idCaso: '',
                            usuario: '',
                            ficha: '',
                            escalado: '',
                            centroFormacion: null,
                            agente: null,
                            descripcion: '',
                            nota: '',
                            fechaInicial: startOfYear,
                            fechaFinal: currentDate,
                            tipoCaso: null,
                            herramienta: null,
                            estado: [],
                            algunEstado: []
                        }
                        setSelectedSavedFilter(null) // Limpiar filtro seleccionado
                        handleClearFilters(clearedFilters)
                    }}
                    className={stylesPage.btnFilter}
                    disabled={isLoadingCases}
                />
                <Button
                    label="Guardar Filtro"
                    onClick={() => setShowSaveFilterModal(true)}
                    className={stylesPage.btnFilter}
                    disabled={isLoadingCases || !hasFiltersToSave()}
                />
                <Button
                    label="Exportar a CSV"
                    onClick={onExportClick}
                    className={stylesPage.btnExport}
                    disabled={isLoadingCases || cases.length === 0}
                />
                <span className={stylesPage.searchWrapper}>
                    <InputText
                        type="search"
                        onChange={e => setGlobalFilterValue(e.target.value)}
                        placeholder="Buscar..."
                        className={stylesPage.searchInput}
                        disabled={isLoadingCases}
                    />
                </span>
            </div>
        </div>
    )

    //* render
    return (
        <div className={stylesPage.content}>
            <Toast ref={toast} />
            <div className="dataTableCustom">
                <DataTable
                    ref={dt}
                    value={cases}
                    tableStyle={{ width: '100%' }}
                    paginator
                    rows={10}
                    paginatorTemplate="RowsPerPageDropdown CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink"
                    currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords} casos"
                    dataKey="CASO_ID"
                    header={header}
                    filters={filters}
                    emptyMessage="No se encontraron casos para los filtros aplicados"
                    loading={isLoadingCases}
                    globalFilterFields={['CASO_ID', 'USUARIO_NOMBRE', 'USUARIO_APELLIDO', 'CENTRO_NOMBRE', 'CASO_DESCRIPCION', 'CASO_ESTADO']}
                >
                    <Column
                        header="No."
                        sortable
                        body={rowData => (
                            <Link href={`/administrador_casos/incidencias-periodo/${rowData.CASO_ID}`}>
                                {rowData.CASO_ID}
                            </Link>
                        )}
                    />
                    <Column
                        field="CASO_MASIVO_ID"
                        header="Caso Masivo"
                        body={rowData => rowData.CASO_MASIVO_ID || ''}
                    />
                    <Column
                        field="CASO_FECHA_RADICACION"
                        header="Fecha"
                        sortable
                    />
                    <Column
                        header="Datos de Usuario"
                        body={rowData => (
                            <div>
                                <small><strong>{rowData.USUARIO_DOCUMENTO}</strong> - {rowData.USUARIO_NOMBRE} {rowData.USUARIO_APELLIDO}</small><br />
                                <small><strong>Centro:</strong> {rowData.CENTRO_NOMBRE}-{rowData.CENTRO_REGIONAL}</small><br />
                                <small><strong>Fichas:</strong> {rowData.CASO_FICHAS}</small>
                            </div>
                        )}
                    />
                    <Column
                        header="Incidencia"
                        body={rowData => (
                            <div>
                                <small><strong>Tipo:</strong> {rowData.CASO_TIPO}</small><br />
                                <small><strong>Descripción:</strong> {stripHtmlAndTruncate(rowData.CASO_DESCRIPCION)}</small>
                            </div>
                        )}
                    />
                    <Column
                        header="Agente Asignado"
                        body={rowData => (
                            <div>
                                <small><strong>Nombre:</strong> {rowData.CASO_AGENTE || 'Sin asignar'}</small><br />
                                <small><strong>Fecha Solución:</strong> {rowData.CASO_FECHA_SOLUCION || 'N/A'}</small><br />
                                <small><strong>Fecha Cierre:</strong> {rowData.CASO_FECHA_CIERRE || 'N/A'}</small>
                            </div>
                        )}
                    />
                    <Column
                        field="CASO_ESTADO"
                        header="Estado"
                        sortable
                        body={rowData => {
                            const estado = rowData.CASO_ESTADO ? rowData.CASO_ESTADO.toUpperCase() : ''
                            let estadoClass = stylesPage.estadoDefault

                            if (estado.includes('NUEVO')) estadoClass = stylesPage.estadoNuevo
                            else if (estado.includes('PROCESO')) estadoClass = stylesPage.estadoEnProceso
                            else if (estado.includes('ESCALADO')) estadoClass = stylesPage.estadoEscalado
                            else if (estado.includes('PENDIENTE')) estadoClass = stylesPage.estadoPendiente
                            else if (estado.includes('SOLUCIONADO')) estadoClass = stylesPage.estadoSolucionado
                            else if (estado.includes('CERRADO')) estadoClass = stylesPage.estadoCerrado
                            else if (estado.includes('EXPIRADO')) estadoClass = stylesPage.estadoExpirado

                            return (
                                <span className={estadoClass + ' ' + stylesPage.estadoBadge}>
                                    {estado}
                                </span>
                            )
                        }}
                    />
                    <Column
                        header="Acciones"
                        body={rowData => (
                            <Link href={`/administrador_casos/incidencias-periodo/${rowData.CASO_ID}`}>
                                <RemoveRedEyeIcon />
                            </Link>
                        )}
                    />
                </DataTable>
            </div>

            {/* Modal para guardar filtro */}
            <Dialog
                visible={showSaveFilterModal}
                onHide={() => setShowSaveFilterModal(false)}
                header="Guardar Filtro"
                style={{ width: '500px' }}
                footer={
                    <div className={stylesPage.actionsRow}>
                        <Button
                            label="Cancelar"
                            onClick={() => {
                                setShowSaveFilterModal(false)
                                setFilterName('')
                            }}
                            disabled={isSavingFilter}
                            className={stylesPage.btnFilter}
                        >
                            <CloseIcon style={{ marginRight: '8px', fontSize: '18px' }} />
                        </Button>
                        <Button
                            label="Guardar"
                            onClick={handleFilterSave}
                            loading={isSavingFilter}
                            className={stylesPage.btnFilter}
                        >
                            <SaveIcon style={{ marginRight: '8px', fontSize: '18px' }} />
                        </Button>
                    </div>
                }
            >
                <div style={{ padding: '1rem 0' }}>
                    <div style={{ marginBottom: '1rem' }}>
                        <label htmlFor="filterName" style={{
                            display: 'block',
                            marginBottom: '0.5rem',
                            fontWeight: '600',
                            color: 'var(--text-color-secondary)'
                        }}>
                            Nombre del Filtro *
                        </label>
                        <InputText
                            id="filterName"
                            value={filterName}
                            onChange={(e) => setFilterName(e.target.value)}
                            placeholder="Ingrese un nombre para el filtro"
                            style={{ width: '100%' }}
                            disabled={isSavingFilter}
                            maxLength={100}
                        />
                    </div>

                    <div style={{
                        backgroundColor: '#f8f9fa',
                        padding: '15px',
                        borderRadius: '6px',
                        border: '1px solid #dee2e6'
                    }}>
                        <h4 style={{
                            margin: '0 0 10px 0',
                            color: 'var(--text-color-secondary)',
                            fontSize: '14px'
                        }}>
                            Filtros a guardar:
                        </h4>
                        <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '8px'
                        }}>
                            {Object.entries(currentFilters).map(([key, value]) => {
                                if (!value || (Array.isArray(value) && value.length === 0)) return null

                                let displayValue = value
                                if (Array.isArray(value)) {
                                    displayValue = value.join(', ')
                                } else if (value instanceof Date) {
                                    displayValue = value.toLocaleDateString('es-CO')
                                }

                                const fieldNames = {
                                    idCaso: 'ID Caso',
                                    usuario: 'Usuario',
                                    ficha: 'Ficha',
                                    escalado: 'Ticket Escalado',
                                    centroFormacion: 'Centro de Formación',
                                    agente: 'Agente',
                                    descripcion: 'Descripción',
                                    nota: 'Texto en Nota',
                                    fechaInicial: 'Fecha Inicial',
                                    fechaFinal: 'Fecha Final',
                                    tipoCaso: 'Tipo de Caso',
                                    herramienta: 'Herramienta',
                                    estado: 'Estado Actual',
                                    algunEstado: 'Estado en Algún Momento'
                                }

                                return (
                                    <div key={key} style={{ fontSize: '12px', lineHeight: '1.4' }}>
                                        <strong style={{ color: 'var(--text-color-secondary)' }}>
                                            {fieldNames[key] || key}:
                                        </strong> {displayValue}
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </div>
            </Dialog>
        </div>
    )
}

IncidenciasPeriodoPage.propTypes = {
    infoPage: PropTypes.object
}

export default IncidenciasPeriodoPage