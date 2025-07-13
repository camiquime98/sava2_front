'use client'

import { useState } from 'react'
import { Button } from 'primereact/button'
import PropTypes from 'prop-types'
import Swal from 'sweetalert2'

// Material UI Icons
import CheckIcon from '@mui/icons-material/Check'
import CloseIcon from '@mui/icons-material/Close'
import FormularioPlantilla from '../components/FormularioPlantilla'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import { validatePlantillaForm } from '../utils/plantillasUtils'
import styles from '../styles/plantillas.module.css'

const CrearPlantilla = ({
    userInfo,
    showToast,
    onVolver,
    onPlantillaCreada
}) => {
    const [formData, setFormData] = useState({
        nombre: '',
        contenido: ''
    })
    const [isSubmitting, setIsSubmitting] = useState(false)

    const handleFormChange = (newData) => {
        setFormData(newData)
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
            const { status, message } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/mensajeria-masiva/plantillas`,
                method: 'POST',
                body: {
                    nombre: formData.nombre,
                    contenido: formData.contenido,
                    usuario_id: userInfo.id
                }
            })

            if (status === 'error') {
                showToast('error', 'Error', message)
                return
            }

            showToast('success', 'Éxito', 'Plantilla creada correctamente')
            
            // Notificar al componente padre y volver
            if (onPlantillaCreada) {
                onPlantillaCreada()
            }
        } catch (error) {
            console.error('Error creando plantilla:', error)
            showToast('error', 'Error', 'No se pudo crear la plantilla')
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleCancelar = async () => {
        // Confirmar si hay cambios sin guardar
        if (formData.nombre || formData.contenido) {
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
            {/* Header */}
            <div className={styles.moduleDescription}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
                    
                    <h1 className={styles.moduleTitle}>
                        
                        Crear Nueva Plantilla
                    </h1>
                </div>
                <p className={styles.moduleInfo}>
                    Crea una nueva plantilla de email para tus campañas de mensajería masiva. 
                    Puedes empezar desde cero o usar una de las plantillas predefinidas como base.
                </p>
            </div>

            {/* Formulario */}
            <div style={{ 
                backgroundColor: '#ffffff', 
                borderRadius: '0.5rem', 
                padding: '1.5rem',
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
            }}>
                <FormularioPlantilla
                    initialData={formData}
                    onChange={handleFormChange}
                    showPredefinidas={true}
                />

                {/* Botones de acción */}
                <div style={{
                    borderTop: '1px solid #dee2e6',
                    paddingTop: '1.5rem',
                    marginTop: '1.5rem',
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: '0.75rem'
                }}>
                    <Button
                        label="Cancelar"
                        icon={<CloseIcon />}
                        onClick={handleCancelar}
                        className={styles.buttonSecondary}
                        disabled={isSubmitting}
                    />
                    <Button
                        label="Crear Plantilla"
                        icon={<CheckIcon />}
                        onClick={handleSubmit}
                        loading={isSubmitting}
                        className={styles.buttonPrimary}
                        disabled={!formData.nombre.trim() || !formData.contenido.trim()}
                    />
                </div>
            </div>

            {/* Tips adicionales */}
            <br></br>
            <div className={styles.moduleDescription}>
                <div style={{ marginBottom: '1rem' }}>
                    <h1 className={styles.moduleTitle}>
                        Consejos para crear plantillas efectivas
                    </h1>
                </div>
                <div className={styles.moduleInfo}>
                    <ul>
                        <li><strong>Usa un nombre descriptivo:</strong> Te ayudará a identificar la plantilla rápidamente.</li>
                        <li><strong>Incluye variables dinámicas:</strong> Como {'{{nombre}}'}, {'{{centro}}'} para personalización automática.</li>
                        <li><strong>Mantén el HTML limpio:</strong> Esto asegura compatibilidad con todos los clientes de email.</li>
                        <li><strong>Prueba en la vista previa:</strong> Verifica cómo se ve antes de guardar.</li>
                        <li><strong>Considera el diseño responsive:</strong> Usa estilos que se adapten a dispositivos móviles.</li>
                    </ul>
                </div>
            </div>
        </div>
    )
}

CrearPlantilla.propTypes = {
    userInfo: PropTypes.object.isRequired,
    showToast: PropTypes.func.isRequired,
    onVolver: PropTypes.func.isRequired,
    onPlantillaCreada: PropTypes.func
}

export default CrearPlantilla