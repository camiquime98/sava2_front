'use client'

import { Button } from 'primereact/button'
import PropTypes from 'prop-types'
import { PLANTILLAS_PREDEFINIDAS } from '../utils/plantillasData'
import stylesMainForm from '@/components/shared/mainForm/mainform.module.css'
import EmailIcon from '@mui/icons-material/Email'
import styles from '../styles/plantillas.module.css'

const PlantillasPredefinidas = ({ onSeleccionar, className = '' }) => {
    const handleSeleccion = (tipo) => {
        const plantilla = PLANTILLAS_PREDEFINIDAS[tipo]
        if (onSeleccionar) {
            onSeleccionar({
                tipo,
                nombre: plantilla.nombre,
                contenido: plantilla.contenido
            })
        }
    }

    return (
        <section className={className}>
            <div className={stylesMainForm.sectionTitle}>
                <h2><EmailIcon />Plantillas Predefinidas</h2>
            </div>
            <div className={stylesMainForm.sectionInputs}>
                <div className={stylesMainForm.field}>
                    <label className={stylesMainForm.label}></label>
                    <div className={styles.templateButtonsContainer}>
                        {Object.entries(PLANTILLAS_PREDEFINIDAS).map(([key, plantilla]) => (
                            <Button
                                key={key}
                                label={plantilla.nombre}
                                onClick={() => handleSeleccion(key)}
                                className={`${styles.button} ${styles.buttonPrimary} ${styles.templateButton}`}
                                tooltip={`Aplicar plantilla: ${plantilla.nombre}`}
                                tooltipOptions={{ position: 'top' }}
                            />
                        ))}
                    </div>
                    <div className={styles.infoBox}>
                        <p className={styles.infoText}>
                            <strong>Tip:</strong> Las plantillas incluyen estilos CSS modernos y variables dinámicas. 
                            Puedes modificar el HTML directamente después de aplicar una plantilla.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    )
}

PlantillasPredefinidas.propTypes = {
    onSeleccionar: PropTypes.func.isRequired,
    className: PropTypes.string
}

export default PlantillasPredefinidas