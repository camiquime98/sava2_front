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
import Link from 'next/link'
import PropTypes from 'prop-types'
import AppContext from '@/context/appContext'
import SaveRoute from '@/components/protectedRoute/saveRoute'
import stylesPage from './stylesPage.module.css'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import Swal from 'sweetalert2'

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
        title: 'Incidencias LMS | Casos por Período',
        route: '/agente_incidencia/incidencias-periodo',
        role: 'AGENTE INCIDENCIAS LMS'
    }
}) => {
    const toast = useRef(null)
    const dt = useRef(null)

    //* context
    const { changeTitle, showNavbar, changeUserInfo, appState, showLoader } = useContext(AppContext.Context)
    const { userInfo } = appState

    //* state de listado y filtros de búsqueda
    const [cases, setCases] = useState([])
    const [totalRecords, setTotalRecords] = useState(0)
    const [isLoadingCases, setIsLoadingCases] = useState(false)
    const [isLoadingMasterData, setIsLoadingMasterData] = useState(false)
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS }
    })

    // Estados para filtros (estructura simplificada como el ejemplo)
    const [fechaInicial, setFechaInicial] = useState(null)
    const [fechaFinal, setFechaFinal] = useState(null)
    const [selectedIdCaso, setSelectedIdCaso] = useState('')
    const [selectedUsuario, setSelectedUsuario] = useState('')
    const [selectedFicha, setSelectedFicha] = useState('')
    const [selectedEscalado, setSelectedEscalado] = useState('')
    const [selectedCentroFormacion, setSelectedCentroFormacion] = useState(null)
    const [selectedAgente, setSelectedAgente] = useState(null)
    const [selectedDescripcion, setSelectedDescripcion] = useState('')
    const [selectedNota, setSelectedNota] = useState('')
    const [selectedTipoCaso, setSelectedTipoCaso] = useState(null)
    const [selectedHerramienta, setSelectedHerramienta] = useState(null)
    const [selectedEstado, setSelectedEstado] = useState([])
    const [selectedAlgunEstado, setSelectedAlgunEstado] = useState([])

    // Estados para opciones de dropdowns
    const [centrosOptions, setCentrosOptions] = useState([])
    const [agentesOptions, setAgentesOptions] = useState([])
    const [tiposCasoOptions, setTiposCasoOptions] = useState([])
    const [herramientasOptions, setHerramientasOptions] = useState([])
    const [estadosOptions, setEstadosOptions] = useState([])

    // Estados para filtros guardados
    const [savedFilters, setSavedFilters] = useState([])
    const [selectedSavedFilter, setSelectedSavedFilter] = useState(null)
    const [showSaveFilterModal, setShowSaveFilterModal] = useState(false)
    const [filterName, setFilterName] = useState('')
    const [isSavingFilter, setIsSavingFilter] = useState(false)

    //* effects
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

    //* Establecer fechas por defecto y cargar casos iniciales
    const setDefaultDateFiltersAndLoadCases = async () => {
        const currentDate = new Date()
        const startOfYear = new Date(currentDate.getFullYear(), 0, 1)
        
        setFechaInicial(startOfYear)
        setFechaFinal(currentDate)
        
        // Cargar casos iniciales con las fechas por defecto
        await loadCases({
            fechaInicial: startOfYear,
            fechaFinal: currentDate
        })
    }

    //* Cargar datos maestros
    const loadMasterData = async () => {
        setIsLoadingMasterData(true)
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

            // Procesar centros
            if (centrosRes.status === 'success' && centrosRes.data) {
                const centrosFormatted = centrosRes.data.map(centro => ({
                    value: centro.cen_id || centro.id,
                    label: `${centro.reg_nombre || centro.regional} / ${centro.cen_nombre || centro.nombre}`
                })).sort((a, b) => a.label.localeCompare(b.label))
                setCentrosOptions(centrosFormatted)
            }

            // Procesar agentes
            if (agentesRes.status === 'success' && agentesRes.data) {
                const agentesFormatted = agentesRes.data.map(agente => ({
                    value: agente.usr_id || agente.id,
                    label: `${agente.usr_nombre || agente.nombre} ${agente.usr_apellido || agente.apellido}`
                })).sort((a, b) => a.label.localeCompare(b.label))
                setAgentesOptions(agentesFormatted)
            }

            // Procesar tipos de caso y herramientas
            if (tiposRes.status === 'success' && tiposRes.data) {
                const tiposCasoFormatted = tiposRes.data.map(tipo => ({
                    value: tipo.id,
                    label: tipo.nombre,
                    herramienta_id: tipo.herramienta_id
                })).sort((a, b) => a.label.localeCompare(b.label))
                setTiposCasoOptions(tiposCasoFormatted)

                // Extraer herramientas únicas
                const herramientasUnicas = new Map()
                tiposRes.data.forEach(tipo => {
                    if (!herramientasUnicas.has(tipo.herramienta_id)) {
                        herramientasUnicas.set(tipo.herramienta_id, {
                            value: tipo.herramienta_id,
                            label: tipo.herramienta
                        })
                    }
                })
                const herramientasFormatted = Array.from(herramientasUnicas.values())
                    .sort((a, b) => a.label.localeCompare(b.label))
                setHerramientasOptions(herramientasFormatted)
            }

            // Procesar estados
            if (estadosRes.status === 'success' && estadosRes.data) {
                const estadosFormatted = estadosRes.data.map(estado => ({
                    value: estado.code || estado.id,
                    label: estado.name || estado.nombre
                }))
                setEstadosOptions(estadosFormatted)
            }

        } catch (error) {
            console.error('Error cargando datos maestros:', error)
            toast.current?.show({
                severity: 'error',
                summary: 'Error',
                detail: 'Error cargando datos del sistema',
                life: 5000
            })
        } finally {
            setIsLoadingMasterData(false)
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

    //* Cargar casos
    const loadCases = async (filters = {}, page = 0, pageSize = 10) => {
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
                setTotalRecords(response.data.total || 0)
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
            setTotalRecords(0)
        } finally {
            setIsLoadingCases(false)
        }
    }

    //* Aplicar filtros (como en el ejemplo)
    const onFilterClick = () => {
        const currentFilters = {
            fechaInicial,
            fechaFinal,
            idCaso: selectedIdCaso,
            usuario: selectedUsuario,
            ficha: selectedFicha,
            escalado: selectedEscalado,
            centroFormacion: selectedCentroFormacion,
            agente: selectedAgente,
            descripcion: selectedDescripcion,
            nota: selectedNota,
            tipoCaso: selectedTipoCaso,
            herramienta: selectedHerramienta,
            estado: selectedEstado,
            algunEstado: selectedAlgunEstado
        }
        loadCases(currentFilters)
    }

    //* Limpiar filtros (como en el ejemplo)
    const onClearFilters = () => {
        const currentDate = new Date()
        const startOfYear = new Date(currentDate.getFullYear(), 0, 1)
        
        setFechaInicial(startOfYear)
        setFechaFinal(currentDate)
        setSelectedIdCaso('')
        setSelectedUsuario('')
        setSelectedFicha('')
        setSelectedEscalado('')
        setSelectedCentroFormacion(null)
        setSelectedAgente(null)
        setSelectedDescripcion('')
        setSelectedNota('')
        setSelectedTipoCaso(null)
        setSelectedHerramienta(null)
        setSelectedEstado([])
        setSelectedAlgunEstado([])
        setSelectedSavedFilter(null)
        setFilters({
            global: { value: null, matchMode: FilterMatchMode.CONTAINS }
        })
        
        loadCases({
            fechaInicial: startOfYear,
            fechaFinal: currentDate
        })
    }

    //* Seleccionar filtro guardado
    const handleFilterSelect = async (savedFilter) => {
        if (!savedFilter) {
            setSelectedSavedFilter(null)
            return
        }

        try {
            const parsedFilters = JSON.parse(savedFilter.fil_query || '{}')
            
            // Aplicar filtros parseados
            setFechaInicial(parsedFilters.fechaInicial ? new Date(parsedFilters.fechaInicial) : null)
            setFechaFinal(parsedFilters.fechaFinal ? new Date(parsedFilters.fechaFinal) : null)
            setSelectedIdCaso(parsedFilters.idCaso || '')
            setSelectedUsuario(parsedFilters.usuario || '')
            setSelectedFicha(parsedFilters.ficha || '')
            setSelectedEscalado(parsedFilters.escalado || '')
            setSelectedCentroFormacion(parsedFilters.centroFormacion || null)
            setSelectedAgente(parsedFilters.agente || null)
            setSelectedDescripcion(parsedFilters.descripcion || '')
            setSelectedNota(parsedFilters.nota || '')
            setSelectedTipoCaso(parsedFilters.tipoCaso || null)
            setSelectedHerramienta(parsedFilters.herramienta || null)
            setSelectedEstado(parsedFilters.estado || [])
            setSelectedAlgunEstado(parsedFilters.algunEstado || [])
            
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
            const currentFilters = {
                fechaInicial,
                fechaFinal,
                idCaso: selectedIdCaso,
                usuario: selectedUsuario,
                ficha: selectedFicha,
                escalado: selectedEscalado,
                centroFormacion: selectedCentroFormacion,
                agente: selectedAgente,
                descripcion: selectedDescripcion,
                nota: selectedNota,
                tipoCaso: selectedTipoCaso,
                herramienta: selectedHerramienta,
                estado: selectedEstado,
                algunEstado: selectedAlgunEstado
            }

            const response = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/incidencias-periodo/filtros-guardados`,
                method: 'POST',
                body: {
                    nombre: filterName.trim(),
                    filtros: JSON.stringify(currentFilters)
                }
            })

            if (response.status === 'success') {
                await loadSavedFilters()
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
        return fechaInicial || fechaFinal || selectedIdCaso || selectedUsuario || 
               selectedFicha || selectedEscalado || selectedCentroFormacion || 
               selectedAgente || selectedDescripcion || selectedNota || 
               selectedTipoCaso || selectedHerramienta || 
               (selectedEstado && selectedEstado.length > 0) ||
               (selectedAlgunEstado && selectedAlgunEstado.length > 0)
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

    //* Filtrar tipos de caso según herramienta seleccionada
    const getFilteredTiposCaso = () => {
        if (!selectedHerramienta) {
            return []
        }
        return tiposCasoOptions.filter(tipo => tipo.herramienta_id === selectedHerramienta)
    }

    //* Búsqueda global
    const setGlobalFilterValue = (value) => {
        setFilters({
            ...filters,
            global: { value, matchMode: FilterMatchMode.CONTAINS }
        })
    }

    //* Exportar CSV (como en el ejemplo original)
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

    //* Template para limpiar HTML
    const stripHtmlAndTruncate = (html, maxLength = 200) => {
        if (!html) return ''
        const textOnly = html.replace(/<[^>]*>/g, '')
        return textOnly.length > maxLength ? textOnly.substring(0, maxLength) + '...' : textOnly
    }

    //* Header con filtros (estructura como en el ejemplo)
    const header = (
        <div className={stylesPage.filtersContainer}>
            <div className={stylesPage.gridFilters}>
                {/* Filtros Guardados - Primera fila */}
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <FolderIcon sx={{ fontSize: 15 }}/>
                        <span className={stylesPage.tituloFiltro}>Filtros Guardados</span>  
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
                            <DeleteIcon sx={{ fontSize: 15 }}/>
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
                        <CalendarTodayIcon sx={{ fontSize: 15 }}/>
                        <span className={stylesPage.tituloFiltro}>Fecha Inicial</span>  
                    </span>
                    <Calendar
                        value={fechaInicial}
                        onChange={e => setFechaInicial(e.value)}
                        dateFormat="yy-mm-dd"
                        placeholder="Fecha inicial"
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput} ${stylesPage.calendarInputDate}`}
                        disabled={isLoadingCases}
                    />
                </div>

                {/* Fecha Final */}
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <CalendarTodayIcon sx={{ fontSize: 15 }}/>
                        <span className={stylesPage.tituloFiltro}>Fecha Final</span>  
                    </span>
                    <Calendar
                        value={fechaFinal}
                        onChange={e => setFechaFinal(e.value)}
                        dateFormat="yy-mm-dd"
                        placeholder="Fecha final"
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput} ${stylesPage.calendarInputDate}`}
                        disabled={isLoadingCases}
                    />
                </div>

                {/* ID Caso */}
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <TaskAltIcon sx={{ fontSize: 15 }}/>
                        <span className={stylesPage.tituloFiltro}>ID Caso</span>  
                    </span>
                    <InputText
                        value={selectedIdCaso}
                        onChange={e => setSelectedIdCaso(e.target.value)}
                        placeholder="Ingrese ID del caso"
                        className={stylesPage.searchInputFilter}
                        disabled={isLoadingCases}
                    />
                </div>

                {/* Usuario */}
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <PersonIcon sx={{ fontSize: 15 }}/>
                        <span className={stylesPage.tituloFiltro}>Usuario</span>  
                    </span>
                    <InputText
                        value={selectedUsuario}
                        onChange={e => setSelectedUsuario(e.target.value)}
                        placeholder="Documento o nombre"
                        className={stylesPage.searchInputFilter}
                        disabled={isLoadingCases}
                    />
                </div>

                {/* Ficha */}
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <BadgeIcon sx={{ fontSize: 15 }}/>
                        <span className={stylesPage.tituloFiltro}>Ficha</span>  
                    </span>
                    <InputText
                        value={selectedFicha}
                        onChange={e => setSelectedFicha(e.target.value)}
                        placeholder="Número de ficha"
                        className={stylesPage.searchInputFilter}
                        disabled={isLoadingCases}
                    />
                </div>

                {/* Ticket Escalado */}
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <StickyNote2Icon sx={{ fontSize: 15 }}/>
                        <span className={stylesPage.tituloFiltro}>Ticket</span>  
                    </span>
                    <InputText
                        value={selectedEscalado}
                        onChange={e => setSelectedEscalado(e.target.value)}
                        placeholder="Ticket escalado"
                        className={stylesPage.searchInputFilter}
                        disabled={isLoadingCases}
                    />
                </div>

                {/* Centro */}
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <BusinessIcon sx={{ fontSize: 15 }}/>
                        <span className={stylesPage.tituloFiltro}>Centro</span>  
                    </span>
                    <Dropdown
                        value={selectedCentroFormacion}
                        options={[{label: 'TODOS', value: null}, ...centrosOptions]}
                        onChange={e => setSelectedCentroFormacion(e.value)}
                        placeholder="Seleccionar centro"
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput} centroDropdown`}
                        disabled={isLoadingCases}
                        filter
                        showClear
                    />
                </div>

                {/* Agente */}
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <PersonIcon sx={{ fontSize: 15 }}/>
                        <span className={stylesPage.tituloFiltro}>Agente</span>  
                    </span>
                    <Dropdown
                        value={selectedAgente}
                        options={[{label: 'TODOS', value: null}, ...agentesOptions]}
                        onChange={e => setSelectedAgente(e.value)}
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
                        <BuildIcon sx={{ fontSize: 15 }}/>
                        <span className={stylesPage.tituloFiltro}>Herramienta</span>  
                    </span>
                    <Dropdown
                        value={selectedHerramienta}
                        options={[{label: 'TODOS', value: null}, ...herramientasOptions]}
                        onChange={e => {
                            setSelectedHerramienta(e.value)
                            setSelectedTipoCaso(null) // Limpiar tipo de caso cuando cambia herramienta
                        }}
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
                        <CategoryIcon sx={{ fontSize: 15 }}/>
                        <span className={stylesPage.tituloFiltro}>Tipo Caso</span>  
                    </span>
                    <Dropdown
                        value={selectedTipoCaso}
                        options={[{label: 'TODOS', value: null}, ...getFilteredTiposCaso()]}
                        onChange={e => setSelectedTipoCaso(e.value)}
                        placeholder={selectedHerramienta ? "Seleccionar tipo" : "Primero seleccione herramienta"}
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput}`}
                        disabled={!selectedHerramienta || isLoadingCases}
                        filter
                        showClear
                    />
                </div>

                {/* Descripción */}
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <DescriptionIcon sx={{ fontSize: 15 }}/>
                        <span className={stylesPage.tituloFiltro}>Descripción</span>  
                    </span>
                    <InputText
                        value={selectedDescripcion}
                        onChange={e => setSelectedDescripcion(e.target.value)}
                        placeholder="Texto en descripción"
                        className={stylesPage.searchInputFilter}
                        disabled={isLoadingCases}
                    />
                </div>

                {/* Texto en Nota */}
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <StickyNote2Icon sx={{ fontSize: 15 }}/>
                        <span className={stylesPage.tituloFiltro}>Nota</span>  
                    </span>
                    <InputText
                        value={selectedNota}
                        onChange={e => setSelectedNota(e.target.value)}
                        placeholder="Texto en notas"
                        className={stylesPage.searchInputFilter}
                        disabled={isLoadingCases}
                    />
                </div>

                {/* Estado Actual */}
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <ScatterPlotIcon sx={{ fontSize: 15 }}/>
                        <span className={stylesPage.tituloFiltro}>Estado</span>  
                    </span>
                    <MultiSelect
                        value={selectedEstado}
                        options={estadosOptions}
                        onChange={e => setSelectedEstado(e.value)}
                        placeholder="Estados actuales"
                        className={stylesPage.multiSelect}
                        disabled={isLoadingCases}
                        filter
                        maxSelectedLabels={2}
                        selectedItemsLabel="{0} estados"
                    />
                </div>

                {/* Algún Estado */}
                <div className="p-inputgroup">
                    <span className={stylesPage.filterBox}>
                        <ScatterPlotIcon sx={{ fontSize: 15 }}/>
                        <span className={stylesPage.tituloFiltro}>Algún Estado</span>  
                    </span>
                    <MultiSelect
                        value={selectedAlgunEstado}
                        options={estadosOptions}
                        onChange={e => setSelectedAlgunEstado(e.value)}
                        placeholder="En algún momento"
                        className={stylesPage.multiSelect}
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
                    onClick={onFilterClick} 
                    className={stylesPage.btnFilter}
                    loading={isLoadingCases}
                />
                <Button 
                    label="Limpiar Filtros" 
                    onClick={onClearFilters} 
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
                    rowsPerPageOptions={[10, 25, 50, 100]}
                    paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                    dataKey="CASO_ID"
                    header={header}
                    filters={filters}
                    emptyMessage="No se encontraron casos para los filtros aplicados"
                    loading={isLoadingCases}
                    globalFilterFields={['CASO_ID', 'USUARIO_NOMBRE', 'USUARIO_APELLIDO', 'CENTRO_NOMBRE', 'CASO_DESCRIPCION', 'CASO_ESTADO']}
                >
                    {/* Columnas visibles */}
                    <Column
                        header="No."
                        body={rowData => (
                            <Link href={`/agente_incidencia/${rowData.CASO_ID}`}>
                                {rowData.CASO_ID}
                            </Link>
                        )}
                        field="CASO_ID"
                        exportable
                    />
                    <Column 
                        field="CASO_MASIVO_ID" 
                        header="Caso Masivo"
                        body={rowData => rowData.CASO_MASIVO_ID || ''}
                        exportable
                    />
                    <Column 
                        field="CASO_FECHA_RADICACION" 
                        header="Fecha" 
                        exportable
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
                            <Link href={`/agente_incidencia/${rowData.CASO_ID}`}>
                                <RemoveRedEyeIcon />
                            </Link>
                        )}
                    />

                    {/* Columnas solo para exportación */}
                    <Column field="CENTRO_REGIONAL" header="Centro Regional" exportable style={{display: 'none'}} />
                    <Column field="CENTRO_ID" header="Centro ID" exportable style={{display: 'none'}} />
                    <Column field="CENTRO_NOMBRE" header="Centro Nombre" exportable style={{display: 'none'}} />
                    <Column field="USUARIO_DOCUMENTO" header="Usuario Documento" exportable style={{display: 'none'}} />
                    <Column field="USUARIO_NOMBRE" header="Usuario Nombre" exportable style={{display: 'none'}} />
                    <Column field="USUARIO_APELLIDO" header="Usuario Apellido" exportable style={{display: 'none'}} />
                    <Column field="USUARIO_EMAIL" header="Usuario Email" exportable style={{display: 'none'}} />
                    <Column field="CASO_FECHA_RADICACION" header="Fecha Radicación" exportable style={{display: 'none'}} />
                    <Column field="CASO_FICHAS" header="Fichas" exportable style={{display: 'none'}} />
                    <Column field="CASO_IDENTIFICACION_USUARIO_PROBLEMA" header="Identificación Usuario Problema" exportable style={{display: 'none'}} />
                    <Column field="CASO_FECHA_DESDE_CUANDO" header="Fecha Desde Cuando" exportable style={{display: 'none'}} />
                    <Column field="CASO_DESCRIPCION" header="Descripción" exportable style={{display: 'none'}} />
                    <Column field="CASO_TIPO" header="Tipo Caso" exportable style={{display: 'none'}} />
                    <Column field="CASO_TIPO_HERRAMIENTA" header="Tipo Herramienta" exportable style={{display: 'none'}} />
                    <Column field="CASO_TIPO_CATEGORIA" header="Tipo Categoría" exportable style={{display: 'none'}} />
                    <Column field="CASO_ESTADO" header="Estado" exportable style={{display: 'none'}} />
                    <Column field="CASO_ESTADO_ID" header="Estado ID" exportable style={{display: 'none'}} />
                    <Column field="CASO_AGENTE" header="Agente" exportable style={{display: 'none'}} />
                    <Column field="CASO_AGENTE_ID" header="Agente ID" exportable style={{display: 'none'}} />
                    <Column field="CASO_TICKET_PROVEEDOR" header="Ticket Proveedor" exportable style={{display: 'none'}} />
                    <Column field="CASO_FECHA_SOLUCION" header="Fecha Solución" exportable style={{display: 'none'}} />
                    <Column field="CASO_FECHA_CIERRE" header="Fecha Cierre" exportable style={{display: 'none'}} />
                    <Column field="CASO_FECHA_PRIMERA_NOTA_AGENTE" header="Fecha Primera Nota Agente" exportable style={{display: 'none'}} />
                    <Column field="CASO_TIEMPO_PRIMERA_NOTA_AGENTE" header="Tiempo Primera Nota Agente" exportable style={{display: 'none'}} />
                    <Column field="CASO_FECHA_PRIMERA_SOLUCION_AGENTE" header="Fecha Primera Solución Agente" exportable style={{display: 'none'}} />
                    <Column field="CASO_TIEMPO_PRIMERA_SOLUCION_AGENTE" header="Tiempo Primera Solución Agente" exportable style={{display: 'none'}} />
                    <Column field="CASO_FECHA_PRIMERA_CIERRE_AGENTE" header="Fecha Primera Cierre Agente" exportable style={{display: 'none'}} />
                    <Column field="CASO_TIEMPO_PRIMERA_CIERRE_AGENTE" header="Tiempo Primera Cierre Agente" exportable style={{display: 'none'}} />
                    <Column field="CASO_FECHA_ESCALADO_PROVEEDOR" header="Fecha Escalado Proveedor" exportable style={{display: 'none'}} />
                    <Column field="CASO_FECHA_ESCALADO_GESTION_CURRICULAR" header="Fecha Escalado Gestión Curricular" exportable style={{display: 'none'}} />
                    <Column field="ENCUESTA_PROMEDIO" header="Encuesta Promedio" exportable style={{display: 'none'}} />
                    <Column field="ENCUESTA_RESPUESTA_1" header="Encuesta Respuesta 1" exportable style={{display: 'none'}} />
                    <Column field="ENCUESTA_RESPUESTA_2" header="Encuesta Respuesta 2" exportable style={{display: 'none'}} />
                    <Column field="ENCUESTA_RESPUESTA_3" header="Encuesta Respuesta 3" exportable style={{display: 'none'}} />
                    <Column field="ENCUESTA_RESPUESTA_4" header="Encuesta Respuesta 4" exportable style={{display: 'none'}} />
                    <Column field="ENCUESTA_RESPUESTA_5" header="Encuesta Respuesta 5" exportable style={{display: 'none'}} />
                    <Column field="ENCUESTA_RESPUESTA_6" header="Encuesta Respuesta 6" exportable style={{display: 'none'}} />
                    <Column field="TIEMPO_CALENDARIO_PRIMERA_NOTA" header="Tiempo Calendario Primera Nota" exportable style={{display: 'none'}} />
                    <Column field="TIEMPO_CALENDARIO_PRIMERA_SOLUCION" header="Tiempo Calendario Primera Solución" exportable style={{display: 'none'}} />
                    <Column field="TIEMPO_CALENDARIO_PRIMERA_CIERRE" header="Tiempo Calendario Primera Cierre" exportable style={{display: 'none'}} />
                    <Column field="CASO_MASIVO_ID" header="Caso Masivo ID" exportable style={{display: 'none'}} />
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
                </div>
            </Dialog>
        </div>
    )
}

IncidenciasPeriodoPage.propTypes = {
    infoPage: PropTypes.object
}

export default IncidenciasPeriodoPage