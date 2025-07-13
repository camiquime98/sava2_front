import React from 'react'
import PropTypes from 'prop-types'
import styles from './CasosMasivosHeader.module.css'

// Iconos MUI
import RefreshIcon from '@mui/icons-material/Refresh'
import AssessmentIcon from '@mui/icons-material/Assessment'
// import AccessTimeIcon from '@mui/icons-material/AccessTime' // Eliminado porque ya no se usa
import { Button } from 'primereact/button'

const CasosMasivosHeader = ({
    onRefresh,
    isLoading = false,
    lastUpdate = null,
    totalCasos = 0
}) => {
    const formatLastUpdate = (date) => {
        if (!date) return 'Sin actualizaciones'
        
        return date.toLocaleString('es-CO', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        })
    }

    return (
        <div className={styles.pageHeader}>
            <div className={styles.headerContent}>
                <div className={styles.titleSection}>
                    <h1 className={styles.pageTitle}>
                        <AssessmentIcon className={styles.titleIcon} />
                        Lista de Casos Masivos Activos
                    </h1>
                    <p className={styles.pageDescription}>
                        Gestión y administración de casos masivos del sistema
                    </p>
                </div>
                <div className={styles.headerActions}>
                    <div className={styles.infoChip}>
                        Total: <strong>{totalCasos}</strong> casos
                    </div>
                    <div className={styles.lastUpdate}>
                        <div>Última actualización:</div>
                        <small>{formatLastUpdate(lastUpdate)}</small>
                    </div>
                    <Button
                        label="Actualizar"
                        icon={<RefreshIcon className={isLoading ? styles.spinning : ''} />}
                        onClick={onRefresh}
                        className={`${styles.actionButton} ${styles.secondary}`}
                        disabled={isLoading}
                    />
                </div>
            </div>
        </div>
    )
}

CasosMasivosHeader.propTypes = {
    onCreateNew: PropTypes.func,
    onRefresh: PropTypes.func.isRequired,
    isLoading: PropTypes.bool,
    lastUpdate: PropTypes.instanceOf(Date),
    totalCasos: PropTypes.number
}

export default CasosMasivosHeader