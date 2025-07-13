'use client'

import { useState, useEffect, useContext, useRef } from 'react'
import { useRouter } from 'next/navigation'
import PropTypes from 'prop-types'
import Swal from 'sweetalert2'
import AccountCircleIcon from '@mui/icons-material/AccountCircle'
import AppContext from '@/context/appContext'
import MainForm from '@/components/shared/mainForm/mainForm-soporte'
import stylesCrear from './crear.module.css'
import FolderSharedIcon from '@mui/icons-material/FolderShared'
import stylesMainForm from '@/components/shared/mainForm/mainform.module.css'
import InputForm from '@/components/shared/inputForm/inputForm'
import SaveRoute from '@/components/protectedRoute/saveRoute'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import InputFormSoporte from '@/components/shared/inputForm/inputFormSoporte'
import InputEditorAdvanced from '@/components/shared/inputForm/Editor/inputEditor'
import styles from './crearPage.module.css'
import { Toast } from 'primereact/toast'

const ContentPageCreate = ({
    infoPage = {
        title: 'Crear Incidencia',
        route: 'reportador_incidencias/crear'
    }
}) => {

    //* context
    const { changeTitle, showNavbar, showLoader } = useContext(AppContext.Context)

    //* hooks
    const router = useRouter()
    const toast = useRef(null) // Referencia para el componente Toast

    //* states
    const [listCategoryCase, setListCategoryCase] = useState([])
    const [listTypeUser, setListTypeUser] = useState([])
    const [listTypeDocuments, setListTypeDocuments] = useState([])
    const [listTypeCases, setListTypeCases] = useState([])
    const [listTypeEnvironments, setListTypeEnvironments] = useState([])
    const [inputsValues, setInputsValues] = useState([])


    //* effects
    useEffect(() => {
        showLoader(true)
        window.innerWidth <= 1380 ? showNavbar(false) : showNavbar(true)
        changeTitle(infoPage.title)
        SaveRoute({
            routeInfo: infoPage.route,
            title: infoPage.title
        })
        loadCategoryCase()
        loadTypeEnvironments()
        loadTypeUser()
        loadTypeDocuments()
    }, [])

    // Función para mostrar toast
    const showToast = (severity, summary, detail) => {
        toast.current.show({
            severity: severity, // 'success', 'info', 'warn', 'error'
            summary: summary,
            detail: detail,
            life: 3000
        })
    }

    //* methods
    const loadCategoryCase = async () => {
        const { status, message, data } = await ConsumerAPI({ url: `${process.env.NEXT_PUBLIC_API_URL}/reportador_incidencias/categoria_caso` })

        if (status === 'error') {
            console.error(message)
            return false
        }

        setListCategoryCase(data)
    }

    const loadTypeUser = async () => {
        const { status, message, data } = await ConsumerAPI({ url: `${process.env.NEXT_PUBLIC_API_URL}/reportador_incidencias/tipo_usuario` })

        if (status === 'error') {
            console.error(message)
            return false
        }

        setListTypeUser(data)
    }

    const loadTypeCases = async (categoryId) => {
        const { status, message, data } = await ConsumerAPI({ url: `${process.env.NEXT_PUBLIC_API_URL}/reportador_incidencias/tipo_casos/${categoryId}` })

        if (status === 'error') {
            console.error(message)
            return false
        }

        setListTypeCases(data)
    }

    const loadTypeEnvironments = async () => {
        const { status, message, data } = await ConsumerAPI({ url: `${process.env.NEXT_PUBLIC_API_URL}/reportador_incidencias/ambientes` })

        if (status === 'error') {
            console.error(message)
            return false
        }

        setListTypeEnvironments(data)
    }

    const loadTypeDocuments = async () => {
        const { status, message, data } = await ConsumerAPI({ url: `${process.env.NEXT_PUBLIC_API_URL}/reportador_incidencias/tipos_documentos` })

        if (status === 'error') {
            console.error(message)
            return false
        }

        setListTypeDocuments(data)
        showLoader(false)
    }

    const rowCreated = (createdRow) => {
        Swal.fire({
            title: '¡Incidencia creada!',
            text: `La incidencia N° ${createdRow.sop_id} ha sido creada exitosamente`,
            icon: 'success'
        }).then(() => {
            router.push('/reportador_incidencias')
        })
    }

    const rowNotCreated = (message) => {
        Swal.fire({
            title: 'Upss...',
            text: typeof message === 'string' ? message : JSON.stringify(message),
            icon: 'error'
        })
    }

    const validateForm = () => {
        // Desestructuramos los valores actuales del formulario
        const {
            categoriaCaso,
            tipoCaso,
            fichasCaracterizacion,
            ambiente,
            usuarioIncidente,
            tipoID,
            numeroID,
            fechaIncidente,
            incidente,
            evidencias,
            incidentSupporting
        } = inputsValues

        // VALIDACIONES DEL FORMULARIO

        // Validación: Categoría del caso (campo requerido)
        if (!categoriaCaso || categoriaCaso === '') {
            Swal.fire({
                text: 'Debe seleccionar una categoría del caso',
                title: 'Error en la validación',
                icon: 'warning'
            })
            return false
        }

        // Validación: Tipo de caso (campo requerido)
        if (!tipoCaso || tipoCaso === '') {
            Swal.fire({
                text: 'Debe seleccionar un tipo de caso',
                title: 'Error en la validación',
                icon: 'warning'
            })
            return false
        }

        // Validación: Fichas de caracterización (campo requerido)
        if (!fichasCaracterizacion || fichasCaracterizacion.trim() === '') {
            Swal.fire({
                text: 'Debe ingresar el código de la ficha(s) de caracterización',
                title: 'Error en la validación',
                icon: 'warning'
            })
            return false
        }

        // Validación: Ambiente (campo requerido)
        if (!ambiente || ambiente === '') {
            Swal.fire({
                text: 'Debe seleccionar un ambiente',
                title: 'Error en la validación',
                icon: 'warning'
            })
            return false
        }

        // Validación: Usuario que presenta el incidente (campo requerido)
        if (!usuarioIncidente || usuarioIncidente === '') {
            Swal.fire({
                text: 'Debe seleccionar el usuario que presenta el incidente',
                title: 'Error en la validación',
                icon: 'warning'
            })
            return false
        }

        // Validación: Tipo de documento (campo requerido)
        if (!tipoID || tipoID === '') {
            Swal.fire({
                text: 'Debe seleccionar el tipo de documento',
                title: 'Error en la validación',
                icon: 'warning'
            })
            return false
        }

        // Validación: Número de documento (campo requerido)
        if (!numeroID || numeroID.trim() === '') {
            Swal.fire({
                text: 'Debe ingresar el número de documento',
                title: 'Error en la validación',
                icon: 'warning'
            })
            return false
        }

        // Validación: Fecha de incidente (campo requerido)
        if (!fechaIncidente || fechaIncidente === '') {
            Swal.fire({
                text: 'Debe seleccionar la fecha desde que presenta el inconveniente',
                title: 'Error en la validación',
                icon: 'warning'
            })
            return false
        }

        // Validación: Descripción del incidente (campo requerido, mínimo 10 caracteres)
        if (!incidente || incidente.trim().length < 10) {
            Swal.fire({
                text: 'Debe ingresar la descripción del incidente (mínimo 10 caracteres)',
                title: 'Error en la validación',
                icon: 'warning'
            })
            return false
        }

        // VALIDACIÓN: Evidencias
        // El usuario debe subir al menos un archivo o completar el link de evidencia.
        // Si ambos están vacíos → se muestra el mensaje de error.

        // Evaluamos si el usuario ingresó un link
        const hayLink = evidencias && evidencias.trim() !== ''

        // Evaluamos si el usuario subió un archivo
        let hayArchivo = false

        // Caso 1: si el campo contiene un File
        if (incidentSupporting instanceof File) {
            hayArchivo = true
        }
        // Caso 2: si es un FileList y contiene al menos un archivo
        else if (incidentSupporting instanceof FileList && incidentSupporting.length > 0) {
            hayArchivo = true
        }
        // Caso 3: si es un objeto con una propiedad "file" que es un File válido
        else if (typeof incidentSupporting === 'object' && incidentSupporting !== null) {
            if (incidentSupporting.file instanceof File) {
                hayArchivo = true
            }
            // Fallback: si es un objeto plano con al menos una key (compatibilidad con componentes custom)
            else if (Object.keys(incidentSupporting).length > 0) {
                hayArchivo = true
            }
        }

        // Si NO hay link y NO hay archivo → mostramos el mensaje
        if (!hayLink && !hayArchivo) {
            Swal.fire({
                text: 'Suba por lo menos un archivo de evidencia o complete el link de evidencia con una ruta válida a Google Drive, One Drive, Dropbox o su servicio de almacenamiento en la nube preferido.',
                title: 'Error en la validación',
                icon: 'warning'
            })
            return false
        }

        // Si todas las validaciones pasan → retornamos true para que el formulario se envíe
        return true
    }



    // Controlador para manejar el archivo seleccionado
    const handleFileChange = (file) => {
        // Actualizar el estado con el archivo seleccionado
        setInputsValues(prev => ({
            ...prev,
            incidentSupporting: file
        }))
    }

    //* renders
    return (
        <>
            <Toast ref={toast} />
            <div className={styles.moduleDescription}>
                <h1 className={styles.moduleTitle}>Módulo de incidencias - SAVA</h1>
                <p className={styles.moduleInfo}>
                    Este módulo permite reportar incidencias técnicas, o consultas relacionadas con
                    la plataforma SAVA y sus diferentes módulos. Cada caso reportado será asignado a un agente especializado
                    del equipo de soporte técnico de SAVA, quien dará seguimiento y respuesta en el menor tiempo posible.
                </p>
                <p className={styles.moduleInfoHighlight}>
                    Para obtener una respuesta más ágil y precisa, por favor proporcione información clara y detallada sobre
                    el problema, incluyendo los pasos para reproducirlo y el comportamiento esperado.
                </p>
            </div>

            <MainForm className={styles.fullWidthForm} submitText="Radicar Caso" inputsValues={inputsValues} url={`${process.env.NEXT_PUBLIC_API_URL}/reportador_incidencias/crear-incidencias`} method="POST" onSuccesResponse={rowCreated} onErrorResponse={rowNotCreated} useFormData={true} onValidate={validateForm}>
                <section>
                    <div className={stylesMainForm.sectionTitle}>
                        <h2><AccountCircleIcon />Información de la Fila</h2>
                    </div>
                    <div className={`${stylesMainForm.sectionInputs} ${styles.sectionInputs}`}>
                        <InputForm label="Categoría Caso*" type="select" name="categoriaCaso" specialConf={{
                            options: listCategoryCase.map(({ code, name }) => ({ name, code })),
                            valueState: inputsValues,
                            setValueState: setInputsValues,
                            onChange: loadTypeCases
                        }} />
                        <InputForm label="Tipo caso*" type="select" name="tipoCaso" specialConf={{
                            options: listTypeCases.map(({ code, name }) => ({
                                name: `${code} - ${name}`,
                                code
                            })),
                            valueState: inputsValues,
                            setValueState: setInputsValues
                        }} />
                    </div>
                    <div className={stylesCrear.button}>
                        <button type="button" onClick={() => window.open('/videos/como_radicar_caso_sava.mp4', '_blank')}>¿Como radicar caso en SAVA?</button>
                        <button type="button" onClick={() => window.open('/videos/como_cerrar_caso_sava.mp4', '_blank')}>¿Cómo cerrar un caso reportado en SAVA?</button>
                    </div>
                </section>
                <section>
                    <div className={stylesMainForm.sectionTitle}>
                        <h2><FolderSharedIcon />Información corporativa</h2>
                    </div>
                    <div className={`${stylesMainForm.sectionInputs} ${styles.sectionInputs}`}>
                        <InputForm label="Código de la ficha(s) de caracterización. (Separado por - si son varias)" type="text" name="fichasCaracterizacion" specialConf={{
                            valueState: inputsValues,
                            setValueState: setInputsValues
                        }} />
                    </div>
                    <div className={`${stylesMainForm.sectionInputs} ${styles.sectionInputs}`}>
                        <InputForm label="Ambiente*" type="select" name="ambiente" specialConf={{
                            options: listTypeEnvironments.map(({ code, name }) => ({ name, code })),
                            valueState: inputsValues,
                            setValueState: setInputsValues
                        }} />
                        <InputForm label="Usuario que presenta el incidente*" type="select" name="usuarioIncidente" specialConf={{
                            options: listTypeUser.map(({ code, name }) => ({ name, code })),
                            valueState: inputsValues,
                            setValueState: setInputsValues
                        }} />
                    </div>
                    <div className={`${stylesMainForm.sectionInputs} ${styles.sectionInputs}`}>
                        <InputForm label="Tipo de documento de identidad*" type="select" name="tipoID" specialConf={{
                            options: listTypeDocuments.map(({ code, name }) => ({ name, code })),
                            valueState: inputsValues,
                            setValueState: setInputsValues
                        }} />
                        <InputForm label="Número de documento de identidad" type="text" name="numeroID" specialConf={{
                            valueState: inputsValues,
                            setValueState: setInputsValues
                        }} />
                        <InputForm label="Desde que fecha presenta el inconveniente" type="date" name="fechaIncidente" specialConf={{
                            valueState: inputsValues,
                            setValueState: setInputsValues
                        }} />
                    </div>
                    <div className={`${stylesMainForm.sectionInputs} ${styles.sectionInputs}`}>
                        <div className={`${stylesMainForm.field} ${styles.field}`}>
                            <label htmlFor="incidente" className={stylesMainForm.label}>
                                Descripción del incidente
                            </label>
                            <InputEditorAdvanced
                                name="incidente"
                                required={true}
                                valueProp={inputsValues.incidente}
                                specialConf={{
                                    valueState: inputsValues,
                                    setValueState: setInputsValues
                                }}
                                // le damos altura mínima para que no sea muy pequeño
                                size={{ minHeight: '150px' }}
                            />
                        </div>
                    </div>
                    <div className={`${stylesMainForm.sectionInputs} ${styles.sectionInputs}`}>
                        <InputForm label="Link con evidencias" type="text" name="evidencias" specialConf={{
                            valueState: inputsValues,
                            setValueState: setInputsValues
                        }} />
                    </div>
                    <InputFormSoporte
                        className={styles['input-form-upload']}
                        label='Evidencias'
                        helper='La evidencia no es obligatoria, pero puede ayudar al agente a dar una solución más rápida. Puede adjuntar capturas de pantalla, documentos o archivos que muestren el problema reportado. Tipos de archivos permitidos: PDF, DOC, DOCX, JPG, PNG, JPEG (máximo 5MB)'
                        id='supporting'
                        required={false}
                        type="uploadFile"
                        name="incidentSupporting"
                        specialConf={{
                            valueState: inputsValues,
                            setValueState: setInputsValues,
                            nameLabel: 'Seleccionar archivo de evidencia',
                            accept: '.pdf,.doc,.docx,.jpg,.png,.jpeg',
                            maxFileSize: 5 * 1024 * 1024,
                            onChange: handleFileChange,
                            onSuccess: (file) => {
                                showToast('success', 'Archivo cargado', `Archivo "${file.name}" cargado correctamente`)
                            }
                        }}
                    />
                </section>
            </MainForm>
            <div className={styles.supportInfo}>
                <h3>Información adicional</h3>
                <ul>
                    <li>Recibirá notificaciones sobre el avance de su caso por correo electrónico.</li>
                    <li>Puede dar seguimiento a sus casos en la sección <b>Mis casos reportados.</b></li>
                </ul>
            </div>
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