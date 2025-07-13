'use client'

import PropTypes from 'prop-types'

const CaseStatusBadge = ({ 
    estado, 
    stylesPage = {},
    className = '' 
}) => {
    // Función para obtener las clases CSS según el estado
    const getStatusClasses = () => {
        const estadoUpper = estado ? estado.toUpperCase() : ''
        let estadoClass = stylesPage.estadoDefault || 'estado-default'

        if (estadoUpper.includes('NUEVO')) estadoClass = stylesPage.estadoNuevo || 'estado-nuevo'
        else if (estadoUpper.includes('PROCESO')) estadoClass = stylesPage.estadoEnProceso || 'estado-proceso'
        else if (estadoUpper.includes('ESCALADO')) estadoClass = stylesPage.estadoEscalado || 'estado-escalado'
        else if (estadoUpper.includes('PENDIENTE')) estadoClass = stylesPage.estadoPendiente || 'estado-pendiente'
        else if (estadoUpper.includes('SOLUCIONADO')) estadoClass = stylesPage.estadoSolucionado || 'estado-solucionado'
        else if (estadoUpper.includes('CERRADO')) estadoClass = stylesPage.estadoCerrado || 'estado-cerrado'
        else if (estadoUpper.includes('EXPIRADO')) estadoClass = stylesPage.estadoExpirado || 'estado-expirado'

        return `${estadoClass} ${stylesPage.estadoBadge || 'estado-badge'}`
    }

    if (!estado) return null

    return (
        <span className={`${getStatusClasses()} ${className}`}>
            {estado.toUpperCase()}
        </span>
    )
}

CaseStatusBadge.propTypes = {
    estado: PropTypes.string.isRequired,
    stylesPage: PropTypes.object,
    className: PropTypes.string,
}

export default CaseStatusBadge