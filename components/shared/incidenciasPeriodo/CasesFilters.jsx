'use client'

import PropTypes from 'prop-types'
import { InputText } from 'primereact/inputtext'
import { Calendar } from 'primereact/calendar'
import { Dropdown } from 'primereact/dropdown'
import { MultiSelect } from 'primereact/multiselect'
import { Button } from 'primereact/button'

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
import FolderIcon from '@mui/icons-material/Folder'
import DeleteIcon from '@mui/icons-material/Delete'

const CasesFilters = ({
    // Filtros actuales
    fechaInicial,
    fechaFinal,
    selectedIdCaso,
    selectedUsuario,
    selectedFicha,
    selectedEscalado,
    selectedCentroFormacion,
    selectedAgente,
    selectedDescripcion,
    selectedNota,
    selectedTipoCaso,
    selectedHerramienta,
    selectedEstado,
    selectedAlgunEstado,
    
    // Handlers de cambio
    onFechaInicialChange,
    onFechaFinalChange,
    onIdCasoChange,
    onUsuarioChange,
    onFichaChange,
    onEscaladoChange,
    onCentroFormacionChange,
    onAgenteChange,
    onDescripcionChange,
    onNotaChange,
    onTipoCasoChange,
    onHerramientaChange,
    onEstadoChange,
    onAlgunEstadoChange,
    
    // Opciones para dropdowns
    centrosOptions = [],
    agentesOptions = [],
    tiposCasoOptions = [],
    herramientasOptions = [],
    estadosOptions = [],
    
    // Filtros guardados
    savedFilters = [],
    selectedSavedFilter,
    onSavedFilterChange,
    onSavedFilterDelete,
    
    // Acciones
    onApplyFilters,
    onClearFilters,
    onSaveFilter,
    onExportCSV,
    onGlobalSearch,
    
    // Estados
    isLoading = false,
    hasFiltersToSave = false,
    
    // Estilos
    stylesPage = {},
    className = ''
}) => {
    // Filtrar tipos de caso según herramienta seleccionada
    const getFilteredTiposCaso = () => {
        if (!selectedHerramienta) {
            return []
        }
        return tiposCasoOptions.filter(tipo => tipo.herramienta_id === selectedHerramienta)
    }

    // Preparar opciones para dropdown de filtros guardados
    const savedFiltersOptions = [
        { label: 'Filtros guardados', value: null },
        ...savedFilters.map(filter => ({
            label: filter.fil_nombre,
            value: filter,
            data: filter
        }))
    ]

    // Función para truncar el nombre del centro
    const truncateLabel = (label, maxLength = 10) => {
        if (!label) return ''
        return label.length > maxLength ? label.slice(0, maxLength) + '...' : label
    }

    // Opciones de centros con nombre truncado
    const centrosDropdownOptions = [
        { label: 'TODOS', value: null },
        ...centrosOptions.map(opt => ({
            ...opt,
            label: truncateLabel(opt.label, 20)
        }))
    ]

    return (
        <div className={`${stylesPage.filtersContainer} ${className}`}>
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
                        onChange={onSavedFilterChange}
                        placeholder="Filtros guardados"
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput}`}
                        disabled={isLoading}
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
                            onClick={() => onSavedFilterDelete && onSavedFilterDelete(selectedSavedFilter.fil_id)} 
                            className={stylesPage.btnFilter}
                            disabled={isLoading}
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
                        onChange={onFechaInicialChange}
                        dateFormat="yy-mm-dd"
                        placeholder="Fecha inicial"
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput} ${stylesPage.calendarInputDate}`}
                        disabled={isLoading}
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
                        onChange={onFechaFinalChange}
                        dateFormat="yy-mm-dd"
                        placeholder="Fecha final"
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput} ${stylesPage.calendarInputDate}`}
                        disabled={isLoading}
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
                        onChange={onIdCasoChange}
                        placeholder="Ingrese ID del caso"
                        className={stylesPage.searchInputFilter}
                        disabled={isLoading}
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
                        onChange={onUsuarioChange}
                        placeholder="Documento o nombre"
                        className={stylesPage.searchInputFilter}
                        disabled={isLoading}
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
                        onChange={onFichaChange}
                        placeholder="Número de ficha"
                        className={stylesPage.searchInputFilter}
                        disabled={isLoading}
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
                        onChange={onEscaladoChange}
                        placeholder="Ticket escalado"
                        className={stylesPage.searchInputFilter}
                        disabled={isLoading}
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
                        options={centrosDropdownOptions}
                        onChange={onCentroFormacionChange}
                        placeholder="Seleccionar centro"
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput} centroDropdown`}
                        disabled={isLoading}
                        filter
                        showClear
                        itemTemplate={(option) => (
                            <span
                                style={{
                                    display: 'inline-block',
                                    maxWidth: 260,
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                    verticalAlign: 'middle'
                                }}
                                title={option.label}
                            >
                                {option.label}
                            </span>
                        )}
                        valueTemplate={(option, props) => {
                            if (!option) return props.placeholder
                            return (
                                <span
                                    style={{
                                        display: 'inline-block',
                                        maxWidth: 180,
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap',
                                        verticalAlign: 'middle'
                                    }}
                                    title={option.label}
                                >
                                    {option.label}
                                </span>
                            )
                        }}
                        panelClassName="centroDropdownPanel"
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
                        onChange={onAgenteChange}
                        placeholder="Seleccionar agente"
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput}`}
                        disabled={isLoading}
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
                        onChange={onHerramientaChange}
                        placeholder="Seleccionar herramienta"
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput}`}
                        disabled={isLoading}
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
                        onChange={onTipoCasoChange}
                        placeholder={selectedHerramienta ? "Seleccionar tipo" : "Primero seleccione herramienta"}
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput}`}
                        disabled={!selectedHerramienta || isLoading}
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
                        onChange={onDescripcionChange}
                        placeholder="Texto en descripción"
                        className={stylesPage.searchInputFilter}
                        disabled={isLoading}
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
                        onChange={onNotaChange}
                        placeholder="Texto en notas"
                        className={stylesPage.searchInputFilter}
                        disabled={isLoading}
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
                        onChange={onEstadoChange}
                        placeholder="Estados actuales"
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput}`}
                        disabled={isLoading}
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
                        onChange={onAlgunEstadoChange}
                        placeholder="En algún momento"
                        className={`${stylesPage.calendar} ${stylesPage.calendarInput}`}
                        disabled={isLoading}
                        filter
                        maxSelectedLabels={2}
                        selectedItemsLabel="{0} estados"
                    />
                </div>
            </div>

            <div className={stylesPage.actionsRow}>
                <Button 
                    label="Filtrar" 
                    onClick={onApplyFilters} 
                    className={stylesPage.btnFilter}
                    loading={isLoading}
                />
                <Button 
                    label="Limpiar Filtros" 
                    onClick={onClearFilters} 
                    className={stylesPage.btnFilter}
                    disabled={isLoading}
                />
                <Button 
                    label="Guardar Filtro" 
                    onClick={onSaveFilter} 
                    className={stylesPage.btnFilter}
                    disabled={isLoading || !hasFiltersToSave}
                />
                <Button 
                    label="Exportar a CSV" 
                    onClick={onExportCSV} 
                    className={stylesPage.btnExport}
                    disabled={isLoading}
                />
                <span className={stylesPage.searchWrapper}>
                    <InputText
                        type="search"
                        onChange={onGlobalSearch}
                        placeholder="Buscar..."
                        className={stylesPage.searchInput}
                        disabled={isLoading}
                    />
                </span>
            </div>
        </div>
    )
}

CasesFilters.propTypes = {
    // Filtros actuales
    fechaInicial: PropTypes.instanceOf(Date),
    fechaFinal: PropTypes.instanceOf(Date),
    selectedIdCaso: PropTypes.string,
    selectedUsuario: PropTypes.string,
    selectedFicha: PropTypes.string,
    selectedEscalado: PropTypes.string,
    selectedCentroFormacion: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    selectedAgente: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    selectedDescripcion: PropTypes.string,
    selectedNota: PropTypes.string,
    selectedTipoCaso: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    selectedHerramienta: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    selectedEstado: PropTypes.array,
    selectedAlgunEstado: PropTypes.array,
    
    // Handlers de cambio
    onFechaInicialChange: PropTypes.func,
    onFechaFinalChange: PropTypes.func,
    onIdCasoChange: PropTypes.func,
    onUsuarioChange: PropTypes.func,
    onFichaChange: PropTypes.func,
    onEscaladoChange: PropTypes.func,
    onCentroFormacionChange: PropTypes.func,
    onAgenteChange: PropTypes.func,
    onDescripcionChange: PropTypes.func,
    onNotaChange: PropTypes.func,
    onTipoCasoChange: PropTypes.func,
    onHerramientaChange: PropTypes.func,
    onEstadoChange: PropTypes.func,
    onAlgunEstadoChange: PropTypes.func,
    
    // Opciones para dropdowns
    centrosOptions: PropTypes.array,
    agentesOptions: PropTypes.array,
    tiposCasoOptions: PropTypes.array,
    herramientasOptions: PropTypes.array,
    estadosOptions: PropTypes.array,
    
    // Filtros guardados
    savedFilters: PropTypes.array,
    selectedSavedFilter: PropTypes.object,
    onSavedFilterChange: PropTypes.func,
    onSavedFilterDelete: PropTypes.func,
    
    // Acciones
    onApplyFilters: PropTypes.func,
    onClearFilters: PropTypes.func,
    onSaveFilter: PropTypes.func,
    onExportCSV: PropTypes.func,
    onGlobalSearch: PropTypes.func,
    
    // Estados
    isLoading: PropTypes.bool,
    hasFiltersToSave: PropTypes.bool,
    
    // Estilos
    stylesPage: PropTypes.object,
    className: PropTypes.string,
}

export default CasesFilters

// Agrega este CSS en tu archivo global o de módulo correspondiente:
`
.centroDropdown {
    max-width: 300px !important;
    min-width: 200px;
}
.centroDropdownPanel {
    max-width: 320px !important;
    min-width: 200px;
}
`