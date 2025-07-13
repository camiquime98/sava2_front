'use client'

import { useState, useEffect } from 'react'
import PropTypes from 'prop-types'
import { InputText } from 'primereact/inputtext'
import { RadioButton } from 'primereact/radiobutton'
import { Button } from 'primereact/button'
import SaveIcon from '@mui/icons-material/Save'
import Swal from 'sweetalert2'

import ModalView from '@/components/shared/modalView/modalView'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import stylesPage from '../contentApp.module.css'

const HerramientasForm = ({ isActive, onHide, onSubmit, initialData, mode }) => {
    const [form, setForm] = useState({
        her_id: '',
        her_nombre: '',
        her_estado: ''
    })

    useEffect(() => {
        if (initialData) {
            setForm({
                her_id: initialData.her_id || '',
                her_nombre: initialData.her_nombre || '',
                her_estado: initialData.her_estado || ''
            })
        } else {
            setForm({
                her_id: '',
                her_nombre: '',
                her_estado: ''
            })
        }
    }, [initialData, mode])

    const handleChange = (e, field) => {
        setForm(prev => ({ ...prev, [field]: e.target.value }))
    }

    const handleRadioChange = (field, value) => {
        setForm(prev => ({ ...prev, [field]: value }))
    }

    const handleSubmit = async () => {
        if (!form.her_nombre || !form.her_estado) {
            Swal.fire({
                icon: 'warning',
                title: 'Campos obligatorios',
                text: 'Todos los campos son requeridos.',
                confirmButtonText: 'Aceptar'
            })
            return
        }

        try {
            let response
            if (mode === 'create') {
                response = await ConsumerAPI({
                    url: `${process.env.NEXT_PUBLIC_API_URL}/administrador_casos/createHerramientaCaso`,
                    method: 'POST',
                    body: form
                })
            } else if (mode === 'edit') {
                response = await ConsumerAPI({
                    url: `${process.env.NEXT_PUBLIC_API_URL}/administrador_casos/updateHerramientaCaso/${form.her_id}`,
                    method: 'PUT',
                    body: {
                        her_nombre: form.her_nombre,
                        her_estado: form.her_estado
                    }
                })
            }

            const { data, status, message } = response
            if (status !== 'success') throw new Error(message || 'Error en la operación')

            Swal.fire({
                icon: 'success',
                title: `Estado ${mode === 'create' ? 'creado' : 'actualizado'} correctamente`,
                timer: 2000,
                showConfirmButton: false
            })

            onSubmit(data)
        } catch (error) {
            console.error(error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: error.message || 'Ocurrió un error inesperado'
            })
        }
    }

    const isDisabled = mode === 'view' || parseInt(form.her_id) === 0

    return (
        <ModalView
            textTitle={`${mode === 'view' ? 'Ver' : mode === 'edit' ? 'Editar' : 'Crear'} Herramienta del LMS`}
            isActive={isActive}
            onClose={onHide}
            isShowButtonActive={false}
        >
            <div className={`${stylesPage.formRow} ${stylesPage.fullWidthInput}`}>
                <label htmlFor="her_nombre" className={stylesPage.label}>Nombre de la herramienta</label>
                <InputText
                    id="her_nombre"
                    value={form.her_nombre}
                    onChange={(e) => handleChange(e, 'her_nombre')}
                    disabled={isDisabled}
                    placeholder="Digite el nombre de la herramienta"
                />
            </div>

            <div className={`${stylesPage.formRow} ${stylesPage.fullWidthInput}`}>
                <label className={stylesPage.label}>Disponibilidad</label>
                <div className={stylesPage.radioGroupInline}>
                    {['DISPONIBLE', 'NO DISPONIBLE'].map(value => (
                        <div key={value} className={stylesPage.radioOption}>
                            <RadioButton
                                inputId={`estado_${value}`}
                                name="her_estado"
                                value={value}
                                onChange={() => handleRadioChange('her_estado', value)}
                                checked={form.her_estado === value}
                                disabled={isDisabled}
                            />
                            <label htmlFor={`estado_${value}`} className="text-sm"> {value} </label>
                        </div>
                    ))}
                </div>
            </div>

            {!isDisabled && (
                <div className={stylesPage.buttonContainer}>
                    <Button
                        label="Guardar"
                        icon={<SaveIcon />}
                        onClick={handleSubmit}
                        className={`p-button-success ${stylesPage.btnNew}`}
                    />
                </div>
            )}
        </ModalView>
    )
}

HerramientasForm.propTypes = {
    isActive: PropTypes.bool,
    onHide: PropTypes.func,
    onSubmit: PropTypes.func,
    initialData: PropTypes.object,
    mode: PropTypes.string
}

export default HerramientasForm
