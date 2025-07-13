'use client'

import { useState, useEffect, useContext, useRef } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import PropTypes from 'prop-types'
import Swal from 'sweetalert2'
import AppContext from '@/context/appContext'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import MainForm from '@/components/shared/mainForm/mainForm-soporte'
import styles from './crearPage.module.css'
import stylesMainForm from '@/components/shared/mainForm/mainform.module.css'
import InputForm from '@/components/shared/inputForm/inputForm'
import InputEditorAdvanced from '@/components/shared/inputForm/Editor/inputEditor'
import InputFormSoporte from '@/components/shared/inputForm/inputFormSoporte'
import { Toast } from 'primereact/toast'

const ContentPageCreate = () => {

    //* context
    const { changeTitle, showNavbar, showLoader } = useContext(AppContext.Context)

    //* hooks
    const router = useRouter()
    const toast = useRef(null)
    const searchParams = useSearchParams()
    const sop_id = searchParams.get('sop_id')

    //* states
    const [inputsValues, setInputsValues] = useState({
        sop_id: sop_id,
        semilla: '',
        equipoGestor: '',
        errorPresentado: '',
        semillaSupporting: null
    })

    const [listSemillas, setListSemillas] = useState([])
    const [listEquiposGestores, setListEquiposGestores] = useState([])

    //* effects
    useEffect(() => {
        showLoader(false)
        window.innerWidth <= 1380 ? showNavbar(false) : showNavbar(true)
        const tituloDinamico = `Reportar Semillas | Solicitud según Caso SAVA No. ${sop_id}`
        changeTitle(tituloDinamico)
        loadSemillas()
        loadEquiposGestores()
    }, [])

    const loadSemillas = async () => {
        const { status, message, data } = await ConsumerAPI({ url: `${process.env.NEXT_PUBLIC_API_URL}/reportador_semillas/semillas` })

        if (status === 'error') {
            console.error(message)
            return false
        }

        // Mapeamos al formato del combo
        const semillasFormateadas = data.map((semilla) => ({
            name: `${semilla.sem_nombre} - ${semilla.sem_denominacion} (v${semilla.sem_version})`,
            code: semilla.sem_id
        }))

        setListSemillas(semillasFormateadas)
    }

    const loadEquiposGestores = async () => {
        const { status, message, data } = await ConsumerAPI({ url: `${process.env.NEXT_PUBLIC_API_URL}/reportador_semillas/equipos_gestores` })

        if (status === 'error') {
            console.error(message)
            return false
        }

        const equiposFormateados = data.map((equipo) => ({
            name: equipo.eqg_descripcion,
            code: equipo.eqg_id
        }))

        setListEquiposGestores(equiposFormateados)
    }

    //* success
    const rowCreated = (createdRow) => {
        Swal.fire({
            title: '¡Caso semilla creado!',
            text: `El caso de semilla N° ${createdRow.caso_id} ha sido creado exitosamente`,
            icon: 'success'
        }).then(() => {
            router.push('/reportador_semillas')
        })
    }

    //* error
    const rowNotCreated = (message) => {
        Swal.fire({
            title: 'Upss...',
            text: typeof message === 'string' ? message : JSON.stringify(message),
            icon: 'error'
        })
    }

    const validateForm = () => {
        const {
            semilla,
            equipoGestor,
            errorPresentado,
            semillaSupporting
        } = inputsValues

        if (!semilla || semilla === '') {
            Swal.fire({ text: 'Debe seleccionar una semilla.', title: 'Error en la validación', icon: 'warning' })
            return false
        }

        if (!equipoGestor || equipoGestor === '') {
            Swal.fire({ text: 'Debe seleccionar un equipo gestor.', title: 'Error en la validación', icon: 'warning' })
            return false
        }

        if (!errorPresentado || errorPresentado.trim().length < 10) {
            Swal.fire({ text: 'Debe ingresar el error presentado (mínimo 10 caracteres).', title: 'Error en la validación', icon: 'warning' })
            return false
        }

        let hayArchivo = false

        if (semillaSupporting instanceof File) {
            hayArchivo = true
        } else if (semillaSupporting instanceof FileList && semillaSupporting.length > 0) {
            hayArchivo = true
        } else if (typeof semillaSupporting === 'object' && semillaSupporting !== null) {
            if (semillaSupporting.file instanceof File) {
                hayArchivo = true
            } else if (Object.keys(semillaSupporting).length > 0) {
                hayArchivo = true
            }
        }

        if (!hayArchivo) {
            Swal.fire({
                text: 'Debe subir al menos un archivo de evidencia.',
                title: 'Error en la validación',
                icon: 'warning'
            })
            return false
        }

        return true
    }

    // * file handler
    const handleFileChange = (file) => {
        setInputsValues(prev => ({
            ...prev,
            semillaSupporting: file
        }))
    }

    //* renders
    return (
        <>
            <Toast ref={toast} />

            <div className={styles.moduleDescription}>
                <div className={styles.caseRelatedBox}>
                    Caso relacionado de soporte técnico: ID {sop_id}
                </div>
            </div>


            <MainForm
                className={styles.fullWidthForm}
                submitText="Radicar Solicitud"
                inputsValues={inputsValues}
                url={`${process.env.NEXT_PUBLIC_API_URL}/reportador_semillas/crear-semilla`}
                method="POST"
                onSuccesResponse={rowCreated}
                onErrorResponse={rowNotCreated}
                useFormData={true}
                onValidate={validateForm}
            >
                <section>
                    <div className={stylesMainForm.sectionTitle}>
                        <h2>Información del caso semilla</h2>
                    </div>

                    <div className={`${stylesMainForm.sectionInputs} ${styles.sectionInputs}`}>
                        <InputForm
                            label="Semilla *"
                            type="select"
                            name="semilla"
                            specialConf={{
                                options: listSemillas,
                                valueState: inputsValues,
                                setValueState: setInputsValues
                            }}
                        />

                        <InputForm
                            label="Equipo Gestor *"
                            type="select"
                            name="equipoGestor"
                            specialConf={{
                                options: listEquiposGestores,
                                valueState: inputsValues,
                                setValueState: setInputsValues
                            }}
                        />
                    </div>

                    <div className={`${stylesMainForm.sectionInputs} ${styles.sectionInputs}`}>
                        <div className={`${stylesMainForm.field} ${styles.field}`}>
                            <label htmlFor="errorPresentado" className={stylesMainForm.label}>
                                Error presentado/encontrado *
                            </label>
                            <InputEditorAdvanced
                                name="errorPresentado"
                                required={true}
                                valueProp={inputsValues.errorPresentado}
                                specialConf={{
                                    valueState: inputsValues,
                                    setValueState: setInputsValues
                                }}
                                size={{ minHeight: '150px' }}
                            />
                        </div>
                    </div>

                    <InputFormSoporte
                        className={styles['input-form-upload']}
                        label='Archivos adjuntos'
                        helper='Puede adjuntar evidencias que respalden el caso. Archivos permitidos: PDF, DOC, DOCX, JPG, PNG, JPEG (máximo 5MB)'
                        id='supporting'
                        required={false}
                        type="uploadFile"
                        name="semillaSupporting"
                        specialConf={{
                            valueState: inputsValues,
                            setValueState: setInputsValues,
                            nameLabel: 'Seleccionar archivo de evidencia',
                            accept: '.pdf,.doc,.docx,.jpg,.png,.jpeg',
                            maxFileSize: 5 * 1024 * 1024,
                            onChange: handleFileChange,
                            onSuccess: (file) => {
                                toast.current.show({
                                    severity: 'success',
                                    summary: 'Archivo cargado',
                                    detail: `Archivo "${file.name}" cargado correctamente`,
                                    life: 3000
                                })
                            }
                        }}
                    />
                </section>
            </MainForm>
        </>
    )
}

ContentPageCreate.propTypes = {
    infoPage: PropTypes.shape({
        title: PropTypes.string,
        route: PropTypes.string
    }).isRequired
}

export default ContentPageCreate