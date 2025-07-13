'use client'

import { useState } from 'react'
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { Button } from 'primereact/button'
import { Card } from 'primereact/card'
import { Dialog } from 'primereact/dialog'
import { Checkbox } from 'primereact/checkbox'
import { confirmDialog } from 'primereact/confirmdialog'
import { Tag } from 'primereact/tag'
import { Tooltip } from 'primereact/tooltip'
import PropTypes from 'prop-types'

const CampanasPendientesComponent = ({ 
    campanas, 
    onEnviarCampana, 
    onEliminarCampana, 
    onRecargarCampanas,
    loading, 
    showToast 
}) => {
    const [selectedCampana, setSelectedCampana] = useState(null)
    const [showPreviewDialog, setShowPreviewDialog] = useState(false)
    const [conEncabezadoPie, setConEncabezadoPie] = useState(false)

    const handleEnviarCampana = (campana) => {
        confirmDialog({
            message: `¿Está seguro de enviar la campaña "${campana.core_asunto}"? Se enviarán ${campana.pendientes} emails.`,
            header: 'Confirmar Envío',
            icon: 'pi pi-send',
            acceptLabel: 'Enviar',
            rejectLabel: 'Cancelar',
            accept: async () => {
                const result = await onEnviarCampana(campana.camp_id || campana.idCampaña, conEncabezadoPie)
                if (result.success) {
                    setConEncabezadoPie(false)  // Reset checkbox
                }
            }
        })
    }

    const handleEliminarCampana = (campana) => {
        confirmDialog({
            message: `¿Está seguro de eliminar la campaña "${campana.core_asunto}"? Esta acción no se puede deshacer.`,
            header: 'Confirmar Eliminación',
            icon: 'pi pi-exclamation-triangle',
            acceptClassName: 'p-button-danger',
            acceptLabel: 'Eliminar',
            rejectLabel: 'Cancelar',
            accept: () => onEliminarCampana(campana.camp_id || campana.idCampaña)
        })
    }

    const handlePreviewCampana = (campana) => {
        setSelectedCampana(campana)
        setShowPreviewDialog(true)
    }

    const actionBodyTemplate = (rowData) => {
        return (
            <div className="flex gap-2">
                <Button
                    icon="pi pi-eye"
                    className="p-button-rounded p-button-info p-button-sm"
                    onClick={() => handlePreviewCampana(rowData)}
                    tooltip="Ver detalles"
                    tooltipOptions={{ position: 'top' }}
                />
                <Button
                    icon="pi pi-send"
                    className="p-button-rounded p-button-success p-button-sm"
                    onClick={() => handleEnviarCampana(rowData)}
                    tooltip="Enviar campaña"
                    tooltipOptions={{ position: 'top' }}
                    loading={loading}
                />
                <Button
                    icon="pi pi-trash"
                    className="p-button-rounded p-button-danger p-button-sm"
                    onClick={() => handleEliminarCampana(rowData)}
                    tooltip="Eliminar campaña"
                    tooltipOptions={{ position: 'top' }}
                />
            </div>
        )
    }

    const estadoBodyTemplate = (rowData) => {
        const pendientes = rowData.pendientes || 0
        const enviados = rowData.enviados || 0
        const total = pendientes + enviados

        if (total === 0) {
            return <Tag severity="warning" value="Sin datos" />
        }

        if (pendientes === 0) {
            return <Tag severity="success" value="Enviada" />
        }

        if (enviados === 0) {
            return <Tag severity="info" value="Pendiente" />
        }

        return <Tag severity="warning" value="Parcial" />
    }

    const progresBodyTemplate = (rowData) => {
        const pendientes = rowData.pendientes || 0
        const enviados = rowData.enviados || 0
        const total = pendientes + enviados

        if (total === 0) return '-'

        return (
            <div className="flex align-items-center gap-2">
                <span className="text-sm">{enviados}/{total}</span>
                <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div 
                        className="bg-green-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${(enviados / total) * 100}%` }}
                    ></div>
                </div>
                <span className="text-xs text-gray-500">
                    {Math.round((enviados / total) * 100)}%
                </span>
            </div>
        )
    }

    const fechaBodyTemplate = (rowData) => {
        const fecha = rowData.camp_fecha_creacion || rowData.fecha
        if (!fecha) return '-'
        
        try {
            return new Date(fecha).toLocaleDateString('es-ES', {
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

    const asuntoBodyTemplate = (rowData) => {
        const asunto = rowData.core_asunto || rowData.asunto || 'Sin asunto'
        return (
            <div className="max-w-xs">
                <span 
                    className="block truncate cursor-pointer hover:text-blue-600"
                    title={asunto}
                    onClick={() => handlePreviewCampana(rowData)}
                >
                    {asunto}
                </span>
            </div>
        )
    }

    const header = (
        <div className="flex justify-content-between align-items-center">
            <h3 className="m-0">Campañas Pendientes</h3>
            <div className="flex gap-2">
                <div className="field-checkbox">
                    <Checkbox
                        inputId="encabezado-pie"
                        checked={conEncabezadoPie}
                        onChange={(e) => setConEncabezadoPie(e.checked)}
                    />
                    <label htmlFor="encabezado-pie" className="ml-2">
                        Enviar con encabezado y pie
                    </label>
                    <Tooltip target=".encabezado-info" content="Incluye el encabezado y pie estándar de la institución" />
                    <i className="pi pi-info-circle ml-1 encabezado-info cursor-pointer"></i>
                </div>
                <Button
                    icon="pi pi-refresh"
                    className="p-button-outlined"
                    onClick={onRecargarCampanas}
                    tooltip="Actualizar lista"
                    loading={loading}
                />
            </div>
        </div>
    )

    const dialogFooter = (
        <div>
            <Button 
                label="Cerrar" 
                icon="pi pi-times" 
                onClick={() => setShowPreviewDialog(false)}
                className="p-button-secondary"
            />
            {selectedCampana && (
                <Button
                    label="Enviar"
                    icon="pi pi-send"
                    onClick={() => {
                        setShowPreviewDialog(false)
                        handleEnviarCampana(selectedCampana)
                    }}
                    className="p-button-success ml-2"
                />
            )}
        </div>
    )

    return (
        <div>
            <Card>
                <DataTable
                    value={campanas}
                    header={header}
                    paginator
                    rows={10}
                    rowsPerPageOptions={[5, 10, 25, 50]}
                    loading={loading}
                    emptyMessage="No hay campañas pendientes"
                    responsiveLayout="scroll"
                    stripedRows
                >
                    <Column 
                        field="camp_id" 
                        header="ID" 
                        style={{ width: '80px' }}
                        sortable
                    />
                    <Column 
                        header="Asunto" 
                        body={asuntoBodyTemplate}
                        style={{ minWidth: '200px' }}
                        sortable
                        field="core_asunto"
                    />
                    <Column 
                        header="Estado"
                        body={estadoBodyTemplate}
                        style={{ width: '120px' }}
                        sortable
                    />
                    <Column 
                        header="Progreso"
                        body={progresBodyTemplate}
                        style={{ minWidth: '150px' }}
                    />
                    <Column 
                        field="pendientes"
                        header="Pendientes"
                        style={{ width: '100px' }}
                        sortable
                    />
                    <Column 
                        field="enviados"
                        header="Enviados"
                        style={{ width: '100px' }}
                        sortable
                    />
                    <Column 
                        header="Fecha Creación"
                        body={fechaBodyTemplate}
                        style={{ width: '150px' }}
                        sortable
                        field="camp_fecha_creacion"
                    />
                    <Column 
                        header="Acciones"
                        body={actionBodyTemplate}
                        style={{ width: '150px' }}
                    />
                </DataTable>
            </Card>

            {/* Dialog de preview */}
            <Dialog
                visible={showPreviewDialog}
                onHide={() => setShowPreviewDialog(false)}
                header="Detalles de la Campaña"
                style={{ width: '80vw', maxWidth: '800px' }}
                footer={dialogFooter}
                modal
                resizable={false}
            >
                {selectedCampana && (
                    <div className="grid">
                        <div className="col-12 md:col-6">
                            <h4>Información General</h4>
                            <div className="field">
                                <label className="font-semibold">ID:</label>
                                <span className="ml-2">{selectedCampana.camp_id || selectedCampana.idCampaña}</span>
                            </div>
                            <div className="field">
                                <label className="font-semibold">Asunto:</label>
                                <span className="ml-2">{selectedCampana.core_asunto || selectedCampana.asunto}</span>
                            </div>
                            <div className="field">
                                <label className="font-semibold">Fecha de Creación:</label>
                                <span className="ml-2">{fechaBodyTemplate(selectedCampana)}</span>
                            </div>
                        </div>
                        <div className="col-12 md:col-6">
                            <h4>Estadísticas</h4>
                            <div className="field">
                                <label className="font-semibold">Emails Pendientes:</label>
                                <span className="ml-2 text-orange-600 font-bold">{selectedCampana.pendientes || 0}</span>
                            </div>
                            <div className="field">
                                <label className="font-semibold">Emails Enviados:</label>
                                <span className="ml-2 text-green-600 font-bold">{selectedCampana.enviados || 0}</span>
                            </div>
                            <div className="field">
                                <label className="font-semibold">Total:</label>
                                <span className="ml-2 font-bold">
                                    {(selectedCampana.pendientes || 0) + (selectedCampana.enviados || 0)}
                                </span>
                            </div>
                        </div>
                        <div className="col-12">
                            <h4>Contenido de la Plantilla</h4>
                            <div 
                                className="p-3 border-1 border-300 border-round bg-gray-50"
                                style={{ maxHeight: '300px', overflow: 'auto' }}
                                dangerouslySetInnerHTML={{ 
                                    __html: selectedCampana.corr_texto || selectedCampana.plantilla || 'No disponible' 
                                }}
                            />
                        </div>
                        {selectedCampana.campos && selectedCampana.campos.length > 0 && (
                            <div className="col-12">
                                <h4>Variables de la Plantilla</h4>
                                <div className="flex flex-wrap gap-2">
                                    {selectedCampana.campos.map((campo, index) => (
                                        <span key={index} className="p-tag p-tag-info">
                                            {campo}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </Dialog>
        </div>
    )
}

CampanasPendientesComponent.propTypes = {
    campanas: PropTypes.array.isRequired,
    onEnviarCampana: PropTypes.func.isRequired,
    onEliminarCampana: PropTypes.func.isRequired,
    onRecargarCampanas: PropTypes.func.isRequired,
    loading: PropTypes.bool.isRequired,
    showToast: PropTypes.func.isRequired
}

export default CampanasPendientesComponent