'use client'

import { useState, useEffect } from 'react'
import PropTypes from 'prop-types'
import stylesPage from '../contentApp.module.css'

import { InputText } from 'primereact/inputtext'
import { Dropdown } from 'primereact/dropdown'
import { Button } from 'primereact/button'

import ModalView from '@/components/shared/modalView/modalView'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'

import SaveIcon from '@mui/icons-material/Save'
import Swal from 'sweetalert2'

const RegionalForm = ({ isActive, onHide, onSubmit, departamentos, initialData, mode }) => {
    const [form, setForm] = useState({
        reg_id: '',
        reg_nombre: '',
        reg_dpt_id_fk: ''
    })

    useEffect(() => {
        if (initialData) {
            setForm({
                reg_id: initialData.reg_id || '',
                reg_nombre: initialData.reg_nombre || '',
                reg_dpt_id_fk: initialData.reg_dpt_id_fk || null
            })
        } else {
            setForm({
                reg_id: '',
                reg_nombre: '',
                reg_dpt_id_fk: null
            })
        }
    }, [initialData, mode])

    const handleChange = (e, field) => {
        setForm(prev => ({ ...prev, [field]: e.target.value }))
    }

    const handleDropdownChange = (e) => {
        setForm(prev => ({ ...prev, reg_dpt_id_fk: parseInt(e.value) }))
    }

    const handleSubmit = async () => {
        if (!form.reg_nombre || !form.reg_dpt_id_fk) {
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
                    url: `${process.env.NEXT_PUBLIC_API_URL}/administrador_casos/createRegional`,
                    method: 'POST',
                    body: form
                })
            } else if (mode === 'edit') {
                response = await ConsumerAPI({
                    url: `${process.env.NEXT_PUBLIC_API_URL}/administrador_casos/updateRegional/${form.reg_id}`,
                    method: 'PUT',
                    body: {
                        reg_nombre: form.reg_nombre,
                        reg_dpt_id_fk: form.reg_dpt_id_fk
                    }
                })
            }

            const { data, status, message } = response

            if (status !== 'success') {
                throw new Error(message || 'Error en la operación')
            }

            Swal.fire({
                icon: 'success',
                title: `Regional ${mode === 'create' ? 'creada' : 'actualizada'} correctamente`,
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

    return (
        <ModalView
            textTitle={`${mode === 'view' ? 'Ver' : mode === 'edit' ? 'Editar' : 'Crear'} Regional`}
            isActive={isActive}
            onClose={onHide}
            isShowButtonActive={false}
        >
            <div className={`${stylesPage.formRow} ${stylesPage.fullWidthInput}`}>
                <label htmlFor="reg_nombre" className={stylesPage.label}>Nombre de la Regional</label>
                <InputText
                    id="reg_nombre"
                    value={form.reg_nombre}
                    onChange={(e) => handleChange(e, 'reg_nombre')}
                    disabled={mode === 'view'}
                    placeholder="Digite el nombre de la Regional"
                />
            </div>

            <div className={`${stylesPage.formRow} ${stylesPage.fullWidthInput}`}>
                <label htmlFor="reg_dpt_id_fk" className={stylesPage.label}>Departamento Ubicación</label>
                <Dropdown
                    id="reg_dpt_id_fk"
                    value={form.reg_dpt_id_fk}
                    options={departamentos}
                    optionLabel="dpt_nombre"
                    optionValue="dpt_id"
                    onChange={handleDropdownChange}
                    appendTo={typeof window !== 'undefined' ? document.body : null}
                    placeholder="Seleccione un Departamento"
                    disabled={mode === 'view'}
                    className={stylesPage.alinearIzquierda}
                />
            </div>

            {mode !== 'view' && (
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

RegionalForm.propTypes = {
    isActive: PropTypes.bool,
    onHide: PropTypes.func,
    onSubmit: PropTypes.func,
    departamentos: PropTypes.array,
    initialData: PropTypes.object,
    mode: PropTypes.string
}

export default RegionalForm
