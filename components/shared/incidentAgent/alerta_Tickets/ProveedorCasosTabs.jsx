'use client'

import PropTypes from 'prop-types'
import AssessmentIcon from '@mui/icons-material/Assessment'

const ProveedorCasosTabs = ({
    activeTab = 'desatendidos',
    onTabChange,
    casosCount = {},
    currentUserId = null,
    isLoading = false,
    stylesPage = {},
    className = ''
}) => {
    // Configuración de las pestañas
    const tabsConfig = [
        {
            key: 'desatendidos',
            label: 'Por Atender',
            countKey: 'desatendidos',
            description: 'Casos que requieren atención inmediata'
        },
        {
            key: 'solucionados',
            label: 'Solucionados Proveedor',
            countKey: 'solucionados',
            description: 'Tickets solucionados por el proveedor'
        },
        {
            key: 'porCerrar',
            label: 'Por Cerrar Proveedor',
            countKey: 'por_cerrar',
            description: 'Casos pendientes de cierre'
        },
        {
            key: 'pendienteUsuario',
            label: 'Pendiente Usuario',
            countKey: 'pendiente_usuario',
            description: 'Esperando respuesta del usuario'
        },
        {
            key: 'solucionadosCurricular',
            label: 'Solución/Pend Ecosistema',
            countKey: 'solucionados_curricular',
            description: 'Casos del ecosistema curricular'
        }
    ]

    // Manejar cambio de pestaña
    const handleTabClick = (tabKey) => {
        if (onTabChange && !isLoading) {
            onTabChange(tabKey)
        }
    }

    // Obtener el conteo de casos para un tab específico
    const getCasosCount = (countKey) => {
        if (!casosCount[countKey]) {
            return 0
        }
        
        const casos = casosCount[countKey]
        
        // Si es un array, contar elementos
        if (Array.isArray(casos)) {
            // Filtrar por usuario actual si se proporciona el ID
            if (currentUserId) {
                return casos.filter(caso => 
                    String(caso.usr_id) === String(currentUserId) ||
                    String(caso.usuario_id) === String(currentUserId)
                ).length
            }
            return casos.length
        }
        
        // Si es un objeto con propiedades de conteo
        return casos.total || casos.count || Number(casos) || 0
    }

    // Obtener el total de casos
    const getTotalCasos = () => {
        return tabsConfig.reduce((total, tab) => {
            return total + getCasosCount(tab.countKey)
        }, 0)
    }

    return (
        <div className={`${stylesPage.tabsSection} ${className}`}>
            {/* Header con información general */}
            <div className={stylesPage.sectionTitle}>
                <h2>
                    <AssessmentIcon />
                    Resumen de Casos por Proveedor
                </h2>
                <div className={stylesPage.totalCasos}>
                    Total: <strong>{getTotalCasos()}</strong> casos
                    {isLoading && (
                        <span className={stylesPage.loadingText}>
                            (Actualizando...)
                        </span>
                    )}
                </div>
            </div>

            {/* Pestañas */}
            <div className={stylesPage.tabsContainer}>
                <div className={stylesPage.tabsHeader}>
                    {tabsConfig.map((tab) => {
                        const count = getCasosCount(tab.countKey)
                        const isActive = activeTab === tab.key
                        
                        return (
                            <button
                                key={tab.key} 
                                className={`${stylesPage.tabButton} ${isActive ? stylesPage.tabButtonActive : ''}`}
                                onClick={() => handleTabClick(tab.key)}
                                disabled={isLoading}
                                title={tab.description}
                            >
                                <span className={stylesPage.tabLabel}>
                                    {tab.label}
                                </span>
                                
                                {count > 0 && (
                                    <span className={stylesPage.tabBadge}>
                                        {count}
                                    </span>
                                )}
                            </button>
                        )
                    })}
                </div>
            </div>

            {/* Indicador de carga */}
            {isLoading && (
                <div className={stylesPage.loadingIndicator}>
                    <span>Cargando información de casos...</span>
                </div>
            )}
        </div>
    )
}

ProveedorCasosTabs.propTypes = {
    activeTab: PropTypes.oneOf(['desatendidos', 'solucionados', 'porCerrar', 'pendienteUsuario', 'solucionadosCurricular']),
    onTabChange: PropTypes.func.isRequired,
    casosCount: PropTypes.object,
    currentUserId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    isLoading: PropTypes.bool,
    stylesPage: PropTypes.object,
    className: PropTypes.string
}

export default ProveedorCasosTabs