'use client'

import { useState, useRef } from 'react'
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { Button } from 'primereact/button'
import { Card } from 'primereact/card'
import { Calendar } from 'primereact/calendar'
import { InputText } from 'primereact/inputtext'
import { Dialog } from 'primereact/dialog'
import { Tag } from 'primereact/tag'
import { FilterMatchMode } from 'primereact/api'
import PropTypes from 'prop-types'

const HistorialEnviosComponent = ({ 
    envios, 
    onCargarHistorial, 
    loading, 
    showToast 
}) => {
    const [fechaInicial, setFechaInicial] = useState(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)) // 7 días atrás
    const [fechaFinal, setFechaFinal] = useState(new Date())
    const [selectedEnvio, setSelectedEnvio] = useState(null)
    const [showDetailDialog, setShowDetailDialog] = useState(false)
    const [filters, setFilters] = useState({
        global: { value: null, matchMode: FilterMatchMode.CONTAINS },
        correo: { value: null, matchMode: FilterMatchMode.CONTAINS },
        asunto: { value: null, matchMode: FilterMatchMode.CONTAINS },
        idCampana: { value: null, matchMode: FilterMatchMode.EQUALS }
    })
    const [globalFilterValue, setGlobalFilterValue] = useState('')
    const dt = useRef(null)

    const handleCargarHistorial = () => {
        if (!fechaInicial || !fechaFinal) {
            showToast('warn', 'Advertencia', 'Debe seleccionar ambas fechas')
            return
        }

        if (fechaInicial > fechaFinal) {
            showToast('warn', 'Advertencia', 'La fecha inicial no puede ser mayor a la fecha final')
            return
        }

        const formatDate = (date) => {
            return date.toISOString().split('T')[0] // YYYY-MM-DD
        }

        onCargarHistorial(formatDate(fechaInicial), formatDate(fechaFinal))
    }

    const handleVerDetalle = (envio) => {
        setSelectedEnvio(envio)
        setShowDetailDialog(true)
    }

    const exportCSV = () => {
        dt.current.exportCSV()
    }

    const exportPdf = () => {
        import('jspdf').then((jsPDF) => {
            import('jspdf-autotable').then(() => {
                const doc = new jsPDF.default()
                
                doc.setFontSize(18)
                doc.text('Historial de Envíos - Mensajería Masiva', 14, 22)
                doc.setFontSize(11)
                doc.setTextColor(100)
                
                const exportColumns = [
                    { title: 'ID Campaña', dataKey: 'idCampana' },
                    { title: 'Email', dataKey: 'correo' },
                    { title: 'Asunto', dataKey: 'asunto' },
                    { title: 'Fecha Envío', dataKey: 'fechaEnvio' }
                ]
                
                const exportRows = envios.map(envio => ({
                    idCampana: envio.idCampana || '-',
                    correo: envio.correo || '-',
                    asunto: envio.asunto || '-',
                    fechaEnvio: fechaBodyTemplate(envio) || '-'
                }))
                
                doc.autoTable({
                    columns: exportColumns,
                    body: exportRows,
                    startY: 30,
                    styles: { fontSize: 8 },
                    headStyles: { fillColor: [41, 128, 185] }
                })
                
                doc.save('historial-envios.pdf')
            })
        })
    }

    const onGlobalFilterChange = (e) => {
        const value = e.target.value
        let _filters = { ...filters }
        _filters['global'].value = value
        setFilters(_filters)
        setGlobalFilterValue(value)
    }

    const actionBodyTemplate = (rowData) => {
        return (
            <Button
                icon="pi pi-eye"
                className="p-button-rounded p-button-info p-button-sm"
                onClick={() => handleVerDetalle(rowData)}
                tooltip="Ver detalles"
                tooltipOptions={{ position: 'top' }}
            />
        )
    }

    const fechaBodyTemplate = (rowData) => {
        const fecha = rowData.fechaEnvio
        if (!fecha) return '-'
        
        try {
            return new Date(fecha).toLocaleString('es-ES', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            })
        } catch (error) {
            return fecha
        }
    }

    const correoBodyTemplate = (rowData) => {
        return (
            <div className="max-w-xs">
                <span 
                    className="block truncate"
                    title={rowData.correo}
                >
                    {rowData.correo}
                </span>
            </div>
        )
    }

    const asuntoBodyTemplate = (rowData) => {
        return (
            <div className="max-w-xs">
                <span 
                    className="block truncate"
                    title={rowData.asunto}
                >
                    {rowData.asunto}
                </span>
            </div>
        )
    }

    const estadoBodyTemplate = () => {
        return <Tag severity="success" value="ENVIADO" />
    }

    const header = (
        <div className="flex flex-column md:flex-row md:justify-content-between md:align-items-center gap-3">
            <div className="flex flex-column md:flex-row gap-3 align-items-center">
                <h3 className="m-0">Historial de Envíos</h3>
                <div className="flex gap-2 align-items-center">
                    <Calendar
                        value={fechaInicial}
                        onChange={(e) => setFechaInicial(e.value)}
                        placeholder="Fecha inicial"
                        dateFormat="dd/mm/yy"
                        showIcon
                    />
                    <span>-</span>
                    <Calendar
                        value={fechaFinal}
                        onChange={(e) => setFechaFinal(e.value)}
                        placeholder="Fecha final"
                        dateFormat="dd/mm/yy"
                        showIcon
                    />
                    <Button
                        icon="pi pi-search"
                        label="Buscar"
                        onClick={handleCargarHistorial}
                        loading={loading}
                    />
                </div>
            </div>
            <div className="flex gap-2">
                <div className="p-input-icon-left">
                    <i className="pi pi-search" />
                    <InputText
                        value={globalFilterValue}
                        onChange={onGlobalFilterChange}
                        placeholder="Buscar..."
                    />
                </div>
                <Button
                    type="button"
                    icon="pi pi-file"
                    onClick={exportCSV}
                    className="p-button-help"
                    data-pr-tooltip="CSV"
                    tooltip="Exportar CSV"
                />
                <Button
                    type="button"
                    icon="pi pi-file-pdf"
                    onClick={exportPdf}
                    className="p-button-warning"
                    data-pr-tooltip="PDF"
                    tooltip="Exportar PDF"
                />
            </div>
        </div>
    )

    const dialogFooter = (
        <Button 
            label="Cerrar" 
            icon="pi pi-times" 
            onClick={() => setShowDetailDialog(false)}
            className="p-button-secondary"
        />
    )

    return (
        <div>
            <Card>
                <DataTable
                    ref={dt}
                    value={envios}
                    header={header}
                    paginator
                    rows={25}
                    rowsPerPageOptions={[10, 25, 50, 100]}
                    loading={loading}
                    emptyMessage="No hay envíos en el rango de fechas seleccionado"
                    responsiveLayout="scroll"
                    stripedRows
                    filters={filters}
                    globalFilterFields={['correo', 'asunto', 'idCampana']}
                    filterDisplay="row"
                >
                    <Column 
                        field="idCampana" 
                        header="ID Campaña" 
                        style={{ width: '120px' }}
                        sortable
                        filter
                        filterPlaceholder="Buscar por ID"
                    />
                    <Column 
                        field="correo"
                        header="Email" 
                        body={correoBodyTemplate}
                        style={{ minWidth: '200px' }}
                        sortable
                        filter
                        filterPlaceholder="Buscar por email"
                    />
                    <Column 
                        field="asunto"
                        header="Asunto" 
                        body={asuntoBodyTemplate}
                        style={{ minWidth: '200px' }}
                        sortable
                        filter
                        filterPlaceholder="Buscar por asunto"
                    />
                    <Column 
                        header="Estado"
                        body={estadoBodyTemplate}
                        style={{ width: '100px' }}
                    />
                    <Column 
                        field="fechaEnvio"
                        header="Fecha Envío"
                        body={fechaBodyTemplate}
                        style={{ width: '160px' }}
                        sortable
                    />
                    <Column 
                        header="Acciones"
                        body={actionBodyTemplate}
                        style={{ width: '80px' }}
                    />
                </DataTable>
            </Card>

            {/* Dialog de detalle */}
            <Dialog
                visible={showDetailDialog}
                onHide={() => setShowDetailDialog(false)}
                header="Detalle del Envío"
                style={{ width: '80vw', maxWidth: '700px' }}
                footer={dialogFooter}
                modal
                resizable={false}
            >
                {selectedEnvio && (
                    <div className="grid">
                        <div className="col-12 md:col-6">
                            <h4>Información del Envío</h4>
                            <div className="field">
                                <label className="font-semibold">ID Campaña:</label>
                                <span className="ml-2">{selectedEnvio.idCampana || '-'}</span>
                            </div>
                            <div className="field">
                                <label className="font-semibold">Email Destinatario:</label>
                                <span className="ml-2">{selectedEnvio.correo || '-'}</span>
                            </div>
                            <div className="field">
                                <label className="font-semibold">Asunto:</label>
                                <span className="ml-2">{selectedEnvio.asunto || '-'}</span>
                            </div>
                            <div className="field">
                                <label className="font-semibold">Fecha de Envío:</label>
                                <span className="ml-2">{fechaBodyTemplate(selectedEnvio)}</span>
                            </div>
                            <div className="field">
                                <label className="font-semibold">Estado:</label>
                                <div className="ml-2">
                                    <Tag severity="success" value="ENVIADO" />
                                </div>
                            </div>
                        </div>
                        <div className="col-12 md:col-6">
                            <h4>Usuario que Envió</h4>
                            <div className="field">
                                <label className="font-semibold">Nombre:</label>
                                <span className="ml-2">{selectedEnvio.nombreApellido || 'No disponible'}</span>
                            </div>
                        </div>
                        <div className="col-12">
                            <h4>Contenido del Mensaje</h4>
                            <div 
                                className="p-3 border-1 border-300 border-round bg-gray-50"
                                style={{ maxHeight: '300px', overflow: 'auto' }}
                                dangerouslySetInnerHTML={{ 
                                    __html: selectedEnvio.mensaje || 'No disponible' 
                                }}
                            />
                        </div>
                    </div>
                )}
            </Dialog>
        </div>
    )
}

HistorialEnviosComponent.propTypes = {
    envios: PropTypes.array.isRequired,
    onCargarHistorial: PropTypes.func.isRequired,
    loading: PropTypes.bool.isRequired,
    showToast: PropTypes.func.isRequired
}

export default HistorialEnviosComponent