'use client'

import { forwardRef } from 'react'
import PropTypes from 'prop-types'
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import Link from 'next/link'
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye'

const CasesTable = forwardRef(({
    cases = [],
    isLoading = false,
    filters = {},
    emptyMessage = 'No se encontraron casos',
    globalFilterFields = [],
    stylesPage = {},
    className = ''
}, ref) => {
    
    // Template para limpiar HTML y truncar texto
    const stripHtmlAndTruncate = (html, maxLength = 200) => {
        if (!html) return ''
        const textOnly = html.replace(/<[^>]*>/g, '')
        return textOnly.length > maxLength ? textOnly.substring(0, maxLength) + '...' : textOnly
    }

    // Template para número de caso con link
    const caseNumberTemplate = (rowData) => (
        <Link href={`/agente_incidencia/${rowData.CASO_ID}`}>
            {rowData.CASO_ID}
        </Link>
    )

    // Template para caso masivo
    const casoMasivoTemplate = (rowData) => {
        if (!rowData.CASO_MASIVO_ID) return ''
        
        const tieneNotaCierre = rowData.TIENE_NOTA_CIERRE > 0
        
        return (
            <div className={tieneNotaCierre ? 'caso-masivo-con-cierre' : ''}>
                {rowData.CASO_MASIVO_ID}
                {tieneNotaCierre && (
                    <div className="nota-cierre-indicator">
                        <small>Caso con nota de cierre</small>
                    </div>
                )}
            </div>
        )
    }

    // Template para datos de usuario
    const usuarioTemplate = (rowData) => (
        <div>
            <small><strong>{rowData.USUARIO_DOCUMENTO}</strong> - {rowData.USUARIO_NOMBRE} {rowData.USUARIO_APELLIDO}</small><br />
            <small><strong>Centro:</strong> {rowData.CENTRO_NOMBRE}-{rowData.CENTRO_REGIONAL}</small><br />
            <small><strong>Fichas:</strong> {rowData.CASO_FICHAS}</small>
        </div>
    )

    // Template para incidencia
    const incidenciaTemplate = (rowData) => (
        <div>
            <small><strong>Tipo:</strong> {rowData.CASO_TIPO}</small><br />
            <small><strong>Descripción:</strong> {stripHtmlAndTruncate(rowData.CASO_DESCRIPCION)}</small>
        </div>
    )

    // Template para agente asignado
    const agenteTemplate = (rowData) => (
        <div>
            <small><strong>Nombre:</strong> {rowData.CASO_AGENTE || 'Sin asignar'}</small><br />
            <small><strong>Fecha Solución:</strong> {rowData.CASO_FECHA_SOLUCION || 'N/A'}</small><br />
            <small><strong>Fecha Cierre:</strong> {rowData.CASO_FECHA_CIERRE || 'N/A'}</small>
        </div>
    )

    // Template para estado con estilos institucionales
    const estadoTemplate = (rowData) => {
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
            <span className={`${estadoClass} ${stylesPage.estadoBadge}`}>
                {estado}
            </span>
        )
    }

    // Template para acciones
    const accionesTemplate = (rowData) => (
        <Link href={`/agente_incidencia/${rowData.CASO_ID}`}>
            <RemoveRedEyeIcon />
        </Link>
    )

    return (
        <div className={`dataTableCustom ${className}`}>
            <DataTable
                ref={ref}
                value={cases}
                tableStyle={{ width: '100%' }}
                paginator 
                rows={10}
                rowsPerPageOptions={[10, 25, 50, 100]}
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                dataKey="CASO_ID"
                filters={filters}
                emptyMessage={emptyMessage}
                loading={isLoading}
                globalFilterFields={globalFilterFields}
            >
                <Column
                    header="No."
                    body={caseNumberTemplate}
                    style={{ width: '80px' }}
                />
                <Column 
                    field="CASO_MASIVO_ID" 
                    header="Caso Masivo"
                    body={casoMasivoTemplate}
                    style={{ width: '120px' }}
                />
                <Column 
                    field="CASO_FECHA_RADICACION" 
                    header="Fecha"
                    style={{ width: '100px' }}
                />
                <Column 
                    header="Datos de Usuario"
                    body={usuarioTemplate}
                    style={{ width: '250px' }}
                />
                <Column 
                    header="Incidencia"
                    body={incidenciaTemplate}
                    style={{ width: '300px' }}
                />
                <Column 
                    header="Agente Asignado"
                    body={agenteTemplate}
                    style={{ width: '200px' }}
                />
                <Column
                    field="CASO_ESTADO"
                    header="Estado"
                    body={estadoTemplate}
                    style={{ width: '120px' }}
                />
                <Column
                    header="Acciones"
                    body={accionesTemplate}
                    style={{ width: '80px' }}
                />
            </DataTable>
        </div>
    )
})

CasesTable.displayName = 'CasesTable'

CasesTable.propTypes = {
    cases: PropTypes.array,
    isLoading: PropTypes.bool,
    filters: PropTypes.object,
    emptyMessage: PropTypes.string,
    globalFilterFields: PropTypes.array,
    stylesPage: PropTypes.object,
    className: PropTypes.string,
}

export default CasesTable