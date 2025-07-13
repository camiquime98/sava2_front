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

const CategoriasForm = ({ isActive, onHide, onSubmit, initialData, mode }) => {
    const [form, setForm] = useState({
        ctc_id: '',
        ctc_nombre: '',
        ctc_estado: '',
        ctc_orden: ''
    })

    useEffect(() => {
        if (initialData) {
            setForm({
                ctc_id: initialData.ctc_id || '',
                ctc_nombre: initialData.ctc_nombre || '',
                ctc_estado: initialData.ctc_estado || '',
                ctc_orden: initialData.ctc_orden || ''
            })
        } else {
            setForm({
                ctc_id: '',
                ctc_nombre: '',
                ctc_estado: '',
                ctc_orden: ''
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
        if (!form.ctc_nombre || !form.ctc_estado || form.ctc_orden === '') {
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
                    url: `${process.env.NEXT_PUBLIC_API_URL}/administrador_casos/createCategoriaCaso`,
                    method: 'POST',
                    body: form
                })
            } else if (mode === 'edit') {
                response = await ConsumerAPI({
                    url: `${process.env.NEXT_PUBLIC_API_URL}/administrador_casos/updateCategoriaCaso/${form.ctc_id}`,
                    method: 'PUT',
                    body: {
                        ctc_nombre: form.ctc_nombre,
                        ctc_estado: form.ctc_estado,
                        ctc_orden: form.ctc_orden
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

    const isDisabled = mode === 'view' || parseInt(form.ctc_id) === 0

    return (
        <ModalView
            textTitle={`${mode === 'view' ? 'Ver' : mode === 'edit' ? 'Editar' : 'Crear'} Categorías de los Casos`}
            isActive={isActive}
            onClose={onHide}
            isShowButtonActive={false}
        >
            <div className={`${stylesPage.formRow} ${stylesPage.fullWidthInput}`}>
                <label htmlFor="ctc_nombre" className={stylesPage.label}>Nombre de la Categoría</label>
                <InputText
                    id="ctc_nombre"
                    value={form.ctc_nombre}
                    onChange={(e) => handleChange(e, 'ctc_nombre')}
                    disabled={isDisabled}
                    placeholder="Digite el nombre de la categoría"
                />
            </div>

            <div className={`${stylesPage.formRow} ${stylesPage.fullWidthInput}`}>
                <label className={stylesPage.label}>Disponibilidad</label>
                <div className={stylesPage.radioGroupInline}>
                    {['DISPONIBLE', 'NO DISPONIBLE'].map(value => (
                        <div key={value} className={stylesPage.radioOption}>
                            <RadioButton
                                inputId={`estado_${value}`}
                                name="ctc_estado"
                                value={value}
                                onChange={() => handleRadioChange('ctc_estado', value)}
                                checked={form.ctc_estado === value}
                                disabled={isDisabled}
                            />
                            <label htmlFor={`estado_${value}`} className="text-sm"> {value} </label>
                        </div>
                    ))}
                </div>
            </div>

            <div className={`${stylesPage.formRow} ${stylesPage.halfWidthInput}`}>
                <label htmlFor="ctc_orden" className={stylesPage.label}>Orden ó Prioridad</label>
                <InputText
                    id="ctc_orden"
                    type="number"
                    value={form.ctc_orden}
                    onChange={(e) => handleChange(e, 'ctc_orden')}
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

CategoriasForm.propTypes = {
    isActive: PropTypes.bool,
    onHide: PropTypes.func,
    onSubmit: PropTypes.func,
    initialData: PropTypes.object,
    mode: PropTypes.string
}

export default CategoriasForm
