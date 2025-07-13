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

const EstadoCasoForm = ({ isActive, onHide, onSubmit, initialData, mode }) => {
    const [form, setForm] = useState({
        eca_id: '',
        eca_nombre: '',
        eca_estado: '',
        eca_tipo_estado: '',
        eca_orden: ''
    })

    useEffect(() => {
        if (initialData) {
            setForm({
                eca_id: initialData.eca_id || '',
                eca_nombre: initialData.eca_nombre || '',
                eca_estado: initialData.eca_estado || '',
                eca_tipo_estado: initialData.eca_tipo_estado || '',
                eca_orden: initialData.eca_orden || ''
            })
        } else {
            setForm({
                eca_id: '',
                eca_nombre: '',
                eca_estado: '',
                eca_tipo_estado: '',
                eca_orden: ''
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
        if (!form.eca_nombre || !form.eca_estado || !form.eca_tipo_estado || form.eca_orden === '') {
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
                    url: `${process.env.NEXT_PUBLIC_API_URL}/administrador_casos/createEstadoCaso`,
                    method: 'POST',
                    body: form
                })
            } else if (mode === 'edit') {
                response = await ConsumerAPI({
                    url: `${process.env.NEXT_PUBLIC_API_URL}/administrador_casos/updateEstadoCaso/${form.eca_id}`,
                    method: 'PUT',
                    body: {
                        eca_nombre: form.eca_nombre,
                        eca_estado: form.eca_estado,
                        eca_tipo_estado: form.eca_tipo_estado,
                        eca_orden: form.eca_orden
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

    const isDisabled = mode === 'view' || parseInt(form.eca_id) === 0

    return (
        <ModalView
            textTitle={`${mode === 'view' ? 'Ver' : mode === 'edit' ? 'Editar' : 'Crear'} Estado del Caso`}
            isActive={isActive}
            onClose={onHide}
            isShowButtonActive={false}
        >
            <div className={`${stylesPage.formRow} ${stylesPage.fullWidthInput}`}>
                <label htmlFor="eca_nombre" className={stylesPage.label}>Nombre del Estado</label>
                <InputText
                    id="eca_nombre"
                    value={form.eca_nombre}
                    onChange={(e) => handleChange(e, 'eca_nombre')}
                    disabled={isDisabled}
                    placeholder="Digite el nombre del estado"
                />
            </div>

            <div className={`${stylesPage.formRow} ${stylesPage.fullWidthInput}`}>
                <label className={stylesPage.label}>Disponibilidad</label>
                <div className={stylesPage.radioGroupInline}>
                    {['DISPONIBLE', 'NO DISPONIBLE'].map(value => (
                        <div key={value} className={stylesPage.radioOption}>
                            <RadioButton
                                inputId={`estado_${value}`}
                                name="eca_estado"
                                value={value}
                                onChange={() => handleRadioChange('eca_estado', value)}
                                checked={form.eca_estado === value}
                                disabled={isDisabled}
                            />
                            <label htmlFor={`estado_${value}`} className="text-sm"> {value} </label>
                        </div>
                    ))}
                </div>
            </div>

            <div className={`${stylesPage.formRow} ${stylesPage.fullWidthInput}`}>
                <label className={stylesPage.label}>Condición del Caso</label>
                <div className={stylesPage.radioGroupInline}>
                    {['ABIERTO', 'CERRADO'].map(value => (
                        <div key={value} className={stylesPage.radioOption}>
                            <RadioButton
                                inputId={`tipo_estado_${value}`}
                                name="eca_tipo_estado"
                                value={value}
                                onChange={() => handleRadioChange('eca_tipo_estado', value)}
                                checked={form.eca_tipo_estado === value}
                                disabled={isDisabled}
                            />
                            <label htmlFor={`tipo_estado_${value}`} className="text-sm">{value}</label>
                        </div>
                    ))}
                </div>
            </div>

            <div className={`${stylesPage.formRow} ${stylesPage.halfWidthInput}`}>
                <label htmlFor="eca_orden" className={stylesPage.label}>Orden ó Prioridad</label>
                <InputText
                    id="eca_orden"
                    type="number"
                    value={form.eca_orden}
                    onChange={(e) => handleChange(e, 'eca_orden')}
                    disabled={isDisabled}
                    placeholder="Orden"
                />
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

EstadoCasoForm.propTypes = {
    isActive: PropTypes.bool,
    onHide: PropTypes.func,
    onSubmit: PropTypes.func,
    initialData: PropTypes.object,
    mode: PropTypes.string
}

export default EstadoCasoForm
