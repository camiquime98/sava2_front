'use client'

import { useState, useEffect } from 'react'
import { Button } from 'primereact/button'
import PropTypes from 'prop-types'
import FormularioPlantilla from '../components/FormularioPlantilla'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import { validatePlantillaForm } from '../utils/plantillasUtils'
import styles from '../styles/plantillas.module.css'
import Swal from 'sweetalert2'

// Material UI Icons
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import EditIcon from '@mui/icons-material/Edit'
import CheckIcon from '@mui/icons-material/Check'
import CloseIcon from '@mui/icons-material/Close'

const EditarPlantilla = ({
    plantilla,
    showToast,
    onVolver,
    onPlantillaActualizada
}) => {
    const [formData, setFormData] = useState({
        nombre: '',
        contenido: ''
    })
    const [isSubmitting, setIsSubmitting] = useState(false)
    // Add hasChanges to track modifications
    const [hasChanges, setHasChanges] = useState(false)

    // Cargar datos iniciales de la plantilla
    useEffect(() => {
        if (plantilla) {
            setFormData({
                nombre: plantilla.nombrePlantilla || '',
                contenido: plantilla.textoPlantilla || ''
            })
            setHasChanges(false) // Reset changes flag when plantilla changes
        }
    }, [plantilla])

    // Update handleFormChange to check for differences
    const handleFormChange = (newData) => {
        setFormData(newData)
        // Check if new data is different from original
        const isDifferent = 
            newData.nombre !== plantilla.nombrePlantilla || 
            newData.contenido !== plantilla.textoPlantilla
        setHasChanges(isDifferent)
    }

    const handleSubmit = async () => {
        // Validar formulario
        const validation = validatePlantillaForm(formData)
        if (!validation.isValid) {
            validation.errors.forEach(error => {
                showToast('warn', 'Validación', error)
            })
            return
        }

        setIsSubmitting(true)
        try {
            // Actualizar el objeto según el contrato del backend
            const requestData = {
                idPlantilla: plantilla.corr_id,
                nombre: formData.nombre,
                contenido: formData.contenido
            }

            const { status, message } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/mensajeria-masiva/plantillas/actualizar_plantilla`,
                method: 'POST', // Cambiado a POST según la ruta del backend
                body: requestData
            })

            if (status === 'error') {
                showToast('error', 'Error', message)
                return
            }

            showToast('success', 'Éxito', 'Plantilla actualizada correctamente')
            
            if (onPlantillaActualizada) {
                onPlantillaActualizada()
            }
            onVolver()
        } catch (error) {
            console.error('Error actualizando plantilla:', error)
            showToast('error', 'Error', 'No se pudo actualizar la plantilla')
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleCancelar = async () => {
        const hasUnsavedChanges = 
            formData.nombre !== plantilla.nombrePlantilla || 
            formData.contenido !== plantilla.textoPlantilla

        if (hasUnsavedChanges) {
            const result = await Swal.fire({
                title: '¿Está seguro?',
                text: 'Se perderán los cambios no guardados',
                icon: 'warning',
                showCancelButton: true,
                confirmButtonText: 'Sí, salir',
                cancelButtonText: 'No, continuar editando',
                confirmButtonColor: 'var(--primary-color)',
                cancelButtonColor: 'var(--secondary-color)',
                customClass: {
                    confirmButton: styles.buttonPrimary,
                    cancelButton: styles.buttonSecondary
                }
            })

            if (result.isConfirmed) {
                onVolver()
            }
        } else {
            onVolver()
        }
    }

    return (
        <div className={styles.content}>
            <div className={styles.moduleDescription}>
                <div className={styles.moduleHeader}>
                    <Button
                        icon={<ArrowBackIcon />}
                        onClick={onVolver}
                        className={`${styles.button} ${styles.buttonSecondary}`}
                        tooltip="Volver a la lista"
                        tooltipOptions={{ position: 'top' }}
                    />
                    <h1 className={styles.moduleTitle}>
                        <EditIcon />
                        Editar Plantilla
                    </h1>
                </div>
                <p className={styles.moduleInfo}>
                    Modifica esta plantilla de email según tus necesidades.
                    Los cambios se aplicarán a futuras campañas de mensajería.
                </p>
            </div>

            <div className={styles.formContainer}>
                <FormularioPlantilla
                    initialData={formData}
                    onChange={handleFormChange}
                    showPredefinidas={false}
                />

                <div className={styles.formActions}>
                    <Button
                        label="Cancelar"
                        icon={<CloseIcon />}
                        onClick={handleCancelar}
                        className={`${styles.button} ${styles.buttonSecondary}`}
                        disabled={isSubmitting}
                    />
                    <Button
                        label="Guardar Cambios"
                        icon={<CheckIcon />}
                        onClick={handleSubmit}
                        loading={isSubmitting}
                        className={`${styles.button} ${styles.buttonPrimary}`}
                        disabled={!formData.nombre.trim() || !formData.contenido.trim() || !hasChanges || isSubmitting}
                    />
                </div>
            </div>
        </div>
    )
}

EditarPlantilla.propTypes = {
    plantilla: PropTypes.shape({
        corr_id: PropTypes.number.isRequired,
        nombrePlantilla: PropTypes.string,
        textoPlantilla: PropTypes.string
    }).isRequired,
    userInfo: PropTypes.object.isRequired,
    showToast: PropTypes.func.isRequired,
    onVolver: PropTypes.func.isRequired,
    onPlantillaActualizada: PropTypes.func
}

export default EditarPlantilla