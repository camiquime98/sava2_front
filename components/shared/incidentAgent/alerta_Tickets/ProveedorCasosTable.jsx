'use client'

import { useState, useRef } from 'react'
import PropTypes from 'prop-types'
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { InputText } from 'primereact/inputtext'
import { FilterMatchMode } from 'primereact/api'
import { Button } from 'primereact/button'
import Link from 'next/link'
import ViewIcon from '@mui/icons-material/Visibility'
import GenerateCSV from '@/components/shared/generateCSV/genertateCSV'
import FileDownloadIcon from '@mui/icons-material/FileDownload'
import Swal from 'sweetalert2'
import LoaderTables from '@/components/shared/loader/loaderTables'

const ProveedorCasosTable = ({
    casos = [],
    isLoading = false,
    tabType = 'desatendidos',
    stylesPage = {},
    emptyMessage = 'No hay casos disponibles'
}) => {
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS }
    })
    const [globalFilterValue, setGlobalFilterValue] = useState('')
    const dt = useRef(null)

    // Configuración específica por tipo de tab
    const getTabConfig = () => {
        const configs = {
            desatendidos: {
                title: 'Casos por atender',
                description: 'Casos en estado EN PROCESO / NUEVO en SAVA, previos a hace 2 días.',
                exportFileName: 'Desatendidos',
                showUltimaNota: true
            },
            solucionados: {
                title: 'Casos Solucionados',
                description: 'Tickets que estén en Proveedor con estado SOLUCIONADO/CERRADO/ANULADO y en Sava con estado ESCALADO A SOPORTE TÉCNICO NIVEL 2',
                exportFileName: 'Solucionados',
                showUltimaNota: false
            },
            porCerrar: {
                title: 'Casos Por Cerrar en el Proveedor',
                description: 'Casos ya CERRADO/ANULADO/EXPIRADO en SAVA pero aún no CERRADO/ANULADO en el proveedor',
                exportFileName: 'PorCerrar',
                showUltimaNota: false
            },
            pendienteUsuario: {
                title: 'Casos Pendientes por usuario',
                description: 'Tickets que estén en Proveedor con estado PENDIENTE POR USUARIO',
                exportFileName: 'PendienteUsuario',
                showUltimaNota: false
            },
            solucionadosCurricular: {
                title: 'Casos Solucionados/Pendientes en Ecosistema',
                description: 'Casos de gestión curricular con tickets en estado SOLUCIONADO/PENDIENTE y en Sava estén en ESCALADO A ECOSISTEMA.',
                exportFileName: 'SolucionadosCurricular',
                showUltimaNota: false
            }
        }
        return configs[tabType] || configs.desatendidos
    }

    const config = getTabConfig()

    // Template para número de caso con link
    const caseNumberTemplate = (rowData) => {
        const casoId = rowData.CASO_ID || rowData.sop_id || 'N/A'
        
        if (casoId === 'N/A') return casoId
        
        return (
            <Link href={`/agente_incidencia/${casoId}`} className={stylesPage.caseNumberLink}>
                {casoId}
            </Link>
        )
    }

    const caseActionButton = (rowData) => {
        const casoId = rowData.CASO_ID || rowData.sop_id || 'N/A'

        if (casoId === 'N/A') return casoId

        return (
            <Link href={`/agente_incidencia/${casoId}`}>     
                <ViewIcon style={{ fontSize: 20 }} />              
            </Link>
        )
    }

    // Template para agente (nombre y apellido formateados)
    const agenteTemplate = (rowData) => {
        const nombre = rowData.AGENTE_NOMBRE || rowData.usr_nombre || ''
        const apellido = rowData.AGENTE_APELLIDO || rowData.usr_apellido || ''
        
        if (!nombre && !apellido) return 'N/A'
        
        // Formatear como en el PHP: Primera letra mayúscula y apellidos recortados
        const nombreFormateado = nombre ? nombre.charAt(0).toUpperCase() + nombre.slice(1).toLowerCase() : ''
        
        if (!apellido) return nombreFormateado || 'N/A'
        
        const apellidos = apellido.split(' ')
        let apellidoFormateado = apellidos[0] || ''
        
        if (apellidos.length > 1 && apellidos[1]) {
            apellidoFormateado += ` ${apellidos[1].charAt(0)}.`
        }
        
        return `${nombreFormateado} ${apellidoFormateado}`.trim() || 'N/A'
    }

    // Template para estado SAVA con estilos unificados
    const estadoSavaTemplate = (rowData) => {
        const estado = rowData.CASO_ESTADO || rowData.eca_nombre || ''
        
        if (!estado) return 'N/A'
        
        const estadoUpper = estado.toUpperCase()
        let estadoClass = stylesPage.estadoDefault || ''
        
        // Usar los estilos del sistema
        if (estadoUpper.includes('NUEVO')) estadoClass = stylesPage.estadoNuevo
        else if (estadoUpper.includes('PROCESO')) estadoClass = stylesPage.estadoEnProceso
        else if (estadoUpper.includes('ESCALADO')) estadoClass = stylesPage.estadoEscalado
        else if (estadoUpper.includes('CERRADO')) estadoClass = stylesPage.estadoCerrado
        else if (estadoUpper.includes('SOLUCIONADO')) estadoClass = stylesPage.estadoSolucionado
        else if (estadoUpper.includes('PENDIENTE')) estadoClass = stylesPage.estadoPendiente
        else if (estadoUpper.includes('EXPIRADO')) estadoClass = stylesPage.estadoExpirado
        
        return (
            <span className={`${estadoClass} ${stylesPage.estadoBadge}`}>
                {estado}
            </span>
        )
    }

    // Template para fecha formateada
    const fechaTemplate = (rowData, fieldKey) => {
        let fecha = null
        
        // Intentar diferentes nombres de campos
        switch (fieldKey) {
        case 'ULTIMA_NOTA_FECHA':
            fecha = rowData.ULTIMA_NOTA_FECHA || rowData.fechaUltimaNota
            break
        case 'CASO_FECHA_RADICACION':
            fecha = rowData.CASO_FECHA_RADICACION || rowData.sop_fecha
            break
        case 'FECHA_SOLUCION_GLPI':
            fecha = rowData.FECHA_SOLUCION_GLPI || rowData.fecha_solucion_glpi
            break
        default:
            fecha = rowData[fieldKey]
        }
        
        if (!fecha) return 'N/A'
        
        // Formato como en PHP: quitar los segundos si existen
        if (typeof fecha === 'string' && fecha.length > 16) {
            return fecha.substring(0, 16) // YYYY-MM-DD HH:MM
        }
        
        return fecha
    }

    // Template para ticket/ID de semillas (dependiendo del tab)
    const ticketTemplate = (rowData) => {
        if (tabType === 'solucionadosCurricular') {
            return rowData.SEMILLA_CASO_ID || rowData.sem_casos_scs_id || 'N/A'
        }
        return rowData.TICKET_PROVEEDOR || rowData.sop_ticket_proveedor || 'N/A'
    }

    // Template para estado del ticket/semilla
    const estadoTicketTemplate = (rowData) => {
        if (tabType === 'solucionadosCurricular') {
            return rowData.SEMILLA_ESTADO || rowData.ses_descripcion || 'N/A'
        }
        return rowData.TICKET_ESTADO || rowData.eti_estado || 'N/A'
    }

    // Exportar a CSV con GenerateCSV
    const handleExportCSV = () => {
        if (!casos || !casos.length) {
            Swal.fire({
                icon: 'warning',
                title: 'Sin datos',
                text: 'No hay registros para exportar.',
            })
            return
        }

        GenerateCSV({
            data: casos,
            fileName: config.exportFileName,
            textSuccess: 'Reporte generado correctamente',
            textErrorEmpty: 'No hay registros para exportar'
        })

        Swal.fire({
            icon: 'success',
            title: '¡Reporte generado!',
            text: 'El reporte se ha generado exitosamente.',
            timer: 2000
        })
    }

    // Búsqueda global
    const onGlobalFilterChange = (e) => {
        const value = e.target.value
        let _filters = { ...filters }
        _filters['global'].value = value
        setFilters(_filters)
        setGlobalFilterValue(value)
    }

    // Header con búsqueda y exportar (como otros módulos)
    const header = (
        <div className={stylesPage.actionsRow}>
            <Button
                label="Exportar CSV"
                onClick={handleExportCSV}
                className={stylesPage.btnExportCsv}
                icon={<FileDownloadIcon style={{ fontSize: 18, marginRight: 6 }} />}
                disabled={isLoading || casos.length === 0}
                text // Hace el botón más plano y menos invasivo (PrimeReact >= 9)
                size="small"
            />
            <span className={stylesPage.searchWrapper}>
                <InputText
                    type="search"
                    value={globalFilterValue}
                    onChange={onGlobalFilterChange}
                    placeholder="Buscar..."
                    className={stylesPage.searchInput}
                    disabled={isLoading}
                />
            </span>
        </div>
    )

    // Ordenar casos por ID
    const sortedCasos = [...casos].sort((a, b) => {
        const idA = a.CASO_ID || a.sop_id || 0
        const idB = b.CASO_ID || b.sop_id || 0
        return Number(idA) - Number(idB)
    })

    return (
        <div className={stylesPage.tableSection}>
            {/* Panel de información */}
            <div className={stylesPage.sectionTitle}>
                <h3>{config.title}</h3>
                <p>{config.description}</p>
            </div>

            {/* Tabla de casos */}
            <div className={stylesPage.tableContainer} style={{ position: 'relative' }}>
                {/* Loader personalizado usando el componente LoaderTables */}
                {isLoading && <LoaderTables message="Cargando casos..." size="medium" />}

                <div className="dataTableCustom">
                    <DataTable
                        ref={dt}
                        value={sortedCasos}
                        tableStyle={{ width: '100%' }}
                        paginator
                        rows={10}
                        rowsPerPageOptions={[5, 10, 20, 50, 100]} // <-- Agregado aquí
                        dataKey="CASO_ID"
                        filters={filters}
                        globalFilterFields={[
                            'AGENTE_NOMBRE',
                            'AGENTE_APELLIDO', 
                            'usr_nombre',
                            'usr_apellido',
                            'CASO_ID',
                            'sop_id',
                            'CASO_ESTADO',
                            'eca_nombre',
                            'TICKET_PROVEEDOR',
                            'sop_ticket_proveedor',
                            'TICKET_ESTADO',
                            'eti_estado',
                            'SEMILLA_ESTADO',
                            'ses_descripcion'
                        ]}
                        emptyMessage={emptyMessage}
                        header={header}
                        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                        currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords} casos"
                    >
                        {/* Columna Caso */}
                        <Column 
                            field="CASO_ID" 
                            header="Caso" 
                            body={caseNumberTemplate}
                            sortable
                        />
                        {/* Columna Agente */}
                        <Column 
                            field="AGENTE_NOMBRE" 
                            header="Agente" 
                            body={agenteTemplate}
                            sortable
                        />

                        {/* Columna Estado SAVA */}
                        <Column 
                            field="CASO_ESTADO" 
                            header="Estado SAVA" 
                            body={estadoSavaTemplate}
                            sortable
                        />

                        {/* Columna Última Nota SAVA (solo para desatendidos) */}
                        {config.showUltimaNota && (
                            <Column 
                                field="ULTIMA_NOTA_FECHA" 
                                header="Última Nota SAVA" 
                                body={(rowData) => fechaTemplate(rowData, 'ULTIMA_NOTA_FECHA')}
                                sortable
                            />
                        )}

                        {/* Columna Fecha radicación SAVA */}
                        <Column 
                            field="CASO_FECHA_RADICACION" 
                            header="Fecha radicación SAVA" 
                            body={(rowData) => fechaTemplate(rowData, 'CASO_FECHA_RADICACION')}
                            sortable
                        />

                        {/* Columna Ticket/Semilla */}
                        <Column 
                            field={tabType === 'solucionadosCurricular' ? 'SEMILLA_CASO_ID' : 'TICKET_PROVEEDOR'} 
                            header="Ticket" 
                            body={ticketTemplate}
                        />

                        {/* Columna Estado Ticket/Semilla */}
                        <Column 
                            field={tabType === 'solucionadosCurricular' ? 'SEMILLA_ESTADO' : 'TICKET_ESTADO'} 
                            header="Estado Ticket" 
                            body={estadoTicketTemplate}
                        />

                        {/* Columna Fecha solución GLPI */}
                        <Column 
                            field="FECHA_SOLUCION_GLPI" 
                            header="Fecha solución GLPI" 
                            body={(rowData) => fechaTemplate(rowData, 'FECHA_SOLUCION_GLPI')}
                            sortable
                        />

                        <Column header="Acciones" body={caseActionButton} />
                    </DataTable>
                </div>
            </div>
        </div>
    )
}

ProveedorCasosTable.propTypes = {
    casos: PropTypes.array,
    isLoading: PropTypes.bool,
    tabType: PropTypes.oneOf(['desatendidos', 'solucionados', 'porCerrar', 'pendienteUsuario', 'solucionadosCurricular']),
    onExport: PropTypes.func,
    stylesPage: PropTypes.object,
    className: PropTypes.string,
    emptyMessage: PropTypes.string
}

export default ProveedorCasosTable