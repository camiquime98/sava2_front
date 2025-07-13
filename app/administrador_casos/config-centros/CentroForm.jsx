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

const CentroForm = ({ isActive, onHide, onSubmit, regionales, initialData, mode }) => {
    const [form, setForm] = useState({
        cent_id: '',
        cent_nombre: '',
        cent_reg_id_fk: ''
    })

    useEffect(() => {
        if (initialData) {
            setForm({
                cent_id: initialData.cent_id || '',
                cent_nombre: initialData.cent_nombre || '',
                cent_reg_id_fk: initialData.cent_reg_id_fk || null
            })
        } else {
            setForm({
                cent_id: '',
                cent_nombre: '',
                cent_reg_id_fk: null
            })
        }
    }, [initialData, mode])

    const handleChange = (e, field) => {
        setForm(prev => ({ ...prev, [field]: e.target.value }))
    }

    const handleDropdownChange = (e) => {
        setForm(prev => ({ ...prev, cent_reg_id_fk: parseInt(e.value) }))
    }

    const handleSubmit = async () => {
        if (!form.cent_id || !form.cent_nombre || !form.cent_reg_id_fk) {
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
                    url: `${process.env.NEXT_PUBLIC_API_URL}/administrador_casos/createTrainingCenters`,
                    method: 'POST',
                    body: form
                })
            } else if (mode === 'edit') {
                response = await ConsumerAPI({
                    url: `${process.env.NEXT_PUBLIC_API_URL}/administrador_casos/updateTrainingCenters/${form.cent_id}`,
                    method: 'PUT',
                    body: {
                        cent_nombre: form.cent_nombre,
                        cent_reg_id_fk: form.cent_reg_id_fk
                    }
                })
            }

            const { data, status, message } = response

            if (status !== 'success') {
                throw new Error(message || 'Error en la operación')
            }

            // Enlazar objeto regional completo para reflejarlo en el DataTable
            const regionalSeleccionada = regionales.find(r => r.reg_id === form.cent_reg_id_fk)

            const centroConRegional = {
                ...data.centro,
                regional: regionalSeleccionada ? { ...regionalSeleccionada } : null
            }

            Swal.fire({
                icon: 'success',
                title: `Centro ${mode === 'create' ? 'creado' : 'actualizado'} correctamente`,
                timer: 2000,
                showConfirmButton: false
            })

            // Enviar el centro actualizado con el campo "regional"
            onSubmit(centroConRegional)

            // Limpiar el formulario y cerrar modal
            setForm({
                cent_id: '',
                cent_nombre: '',
                cent_reg_id_fk: null
            })
            onHide()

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
            textTitle={`${mode === 'view' ? 'Ver' : mode === 'edit' ? 'Editar' : 'Crear'} Centro`}
            isActive={isActive}
            onClose={onHide}
            isShowButtonActive={false} // ocultamos botón externo "Abrir"
        >
            <div className={`${stylesPage.formRow} ${stylesPage.halfWidthInput}`}>
                <label htmlFor="cent_id" className={stylesPage.label}>Código del Centro</label>
                <InputText
                    id="cent_id"
                    value={form.cent_id}
                    onChange={(e) => {
                        const value = e.target.value
                        if (/^\d*$/.test(value)) {
                            setForm(prev => ({ ...prev, cent_id: value }))
                        }
                    }}
                    disabled={mode !== 'create'}
                    placeholder="Solo números"
                />
            </div>

            <div className={`${stylesPage.formRow} ${stylesPage.fullWidthInput}`}>
                <label htmlFor="cent_nombre" className={stylesPage.label}>Nombre del Centro</label>
                <InputText
                    id="cent_nombre"
                    value={form.cent_nombre}
                    onChange={(e) => handleChange(e, 'cent_nombre')}
                    disabled={mode === 'view'}
                    placeholder="Digite el nombre del Centro de Formación"
                />
            </div>

            <div className={`${stylesPage.formRow} ${stylesPage.fullWidthInput}`}>
                <label htmlFor="cent_reg_id_fk" className={stylesPage.label}>Nombre de la Regional</label>
                <Dropdown
                    id="cent_reg_id_fk"
                    value={form.cent_reg_id_fk}
                    options={regionales}
                    optionLabel="reg_nombre"
                    optionValue="reg_id"
                    onChange={handleDropdownChange}
                    appendTo={typeof window !== 'undefined' ? document.body : null}
                    placeholder="Seleccione una Regional"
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
                        className={`p-button-success ${stylesPage.btnNew}`} // usa tu estilo actual
                    />
                </div>
            )}

        </ModalView>
    )
}

CentroForm.propTypes = {
    isActive: PropTypes.bool,
    onHide: PropTypes.func,
    onSubmit: PropTypes.func,
    regionales: PropTypes.array,
    initialData: PropTypes.object,
    mode: PropTypes.string
}

export default CentroForm
