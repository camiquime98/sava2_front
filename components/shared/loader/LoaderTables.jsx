'use client'

import PropTypes from 'prop-types'
import styles from './loaderTables.module.css'

const LoaderTables = ({ message = 'Cargando...', size = 'medium' }) => {
    const sizeClass = styles[`loader${size.charAt(0).toUpperCase() + size.slice(1)}`] || styles.loaderMedium

    return (
        <div className={styles.overlay}>
            <div className={styles.loaderContainer}>
                <div className={`${styles.spinnerContainer} ${sizeClass}`}>
                    <div className={`${styles.ring} ${styles.ring1}`}></div>
                    <div className={`${styles.ring} ${styles.ring2}`}></div>
                    <div className={`${styles.ring} ${styles.ring3}`}></div>
                </div>
                <div className={styles.message}>
                    {message}
                </div>
            </div>
        </div>
    )
}

LoaderTables.propTypes = {
    message: PropTypes.string,
    size: PropTypes.oneOf(['small', 'medium', 'large'])
}

export default LoaderTables