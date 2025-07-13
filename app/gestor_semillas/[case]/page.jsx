'use client'

import { useContext, useEffect, useState, useRef } from 'react'
import { useParams } from 'next/navigation'
import PropTypes from 'prop-types'
import AppContext from '@/context/appContext'
import SaveRoute from '@/components/protectedRoute/saveRoute'
import stylesPage from './stylesPage.module.css'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import ConsumerAPIFormData from '@/components/shared/consumerAPI/consumerAPIFormData.jsx'
import { useRouter } from 'next/navigation'
import { Button } from 'primereact/button'
import { Editor } from 'primereact/editor'
import { Dropdown } from 'primereact/dropdown'
import Swal from 'sweetalert2'
import { Checkbox } from 'primereact/checkbox'
import { FileUpload } from 'primereact/fileupload'
import Divider from '@mui/material/Divider'
import DOMPurify from 'dompurify'
import { Dialog } from 'primereact/dialog'
import GroupsIcon from '@mui/icons-material/Groups'
import AssignmentLateIcon from '@mui/icons-material/AssignmentLate'
import BlurCircularIcon from '@mui/icons-material/BlurCircular'
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder'
import PersonOutlineIcon from '@mui/icons-material/PersonOutline'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import GavelIcon from '@mui/icons-material/Gavel'
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutline'
import HdrWeakIcon from '@mui/icons-material/HdrWeak'

import {
    Event as EventIcon,
    Person as PersonIcon,
    TextSnippet as TextSnippetIcon,
    Fingerprint as FingerprintIcon,
    ControlCamera as ControlCameraIcon,
    Gamepad as GamepadIcon,
    MergeType as MergeTypeIcon,
    Check as CheckIcon,
    Quiz as QuizIcon,
    CheckCircle as CheckCircleIcon,
    PersonAdd as PersonAddIcon,
    ArrowUpward as ArrowUpwardIcon,
    Check,
    Reply as ReplyIcon,
    Comment,
    VisibilityOff,
    Update,
    Notes,
    AddCircle as AddCircleIcon,
    Flag as FlagIcon,
} from '@mui/icons-material'

import {

    Tabs,
    Tab,
    Typography,
    Chip
} from '@mui/material'

const TestPage = ({
    infoPage = {
        title: 'Reportar Semillas | Solicitud No.',
        route: '/gestor_semillas',
        role: 'GESTOR SEMILLAS'
    }
}) => {

    const params = useParams()
    const caseId = params.case
    const router = useRouter()

    //* context
    const { changeTitle, showNavbar, changeUserInfo, appState, showLoader } = useContext(AppContext.Context)
    const { userInfo } = appState

    //* states    
    const [notas, setNotas] = useState([])
    const [selectedNoteCategory, setSelectedNoteCategory] = useState(null)
    const [activeTab, setActiveTab] = useState(0)
    const [editorContent, setEditorContent] = useState('')
    const [editorKey, setEditorKey] = useState(0)
    const [selectedState, setSelectedState] = useState(null)
    const [selectedTeam, setSelectedTeam] = useState(null)
    const [stateOptions, setStateOptions] = useState([])
    const [selectedAgent, setSelectedAgent] = useState(null)
    const [agentOptions, setAgentOptions] = useState([])
    const [teamOptions, setTeamOptions] = useState([])
    const [isInternalNote, setIsInternalNote] = useState(false)
    const [modalVisible, setModalVisible] = useState(false)
    const editorRef = useRef(null)
    const [caseInfo, setCaseInfo] = useState({
        idCaso: caseId || null,
        semilla: '',
        ambiente: '',
        area: '',
        familia: '',
        programa: '',
        agenteEscalo: '',
        fechaRegistro: '',
        descripcionError: '',
        equipo: '',
        estado: '',
        agente: '',
        archivos: []
    })

    const [additionalSupporting, setAdditionalSupporting] = useState(null)

    const handleAdditionalSupporting = () => {
        if (additionalSupportingRef.current && typeof additionalSupportingRef.current.clear === 'function') {
            additionalSupportingRef.current.clear()
        } else {
            console.warn('additionalSupportingRef.current no está definido o no tiene método clear')
        }
        setAdditionalSupporting(null)
    }
    const additionalSupportingRef = useRef(null)
    //* context
    const onFileSelect = (e) => {
        if (e.files && e.files.length > 0) {
            const file = e.files[0]
            const allowedExtensions = ['jpg', 'jpeg', 'png', 'pdf', 'doc', 'docx']
            const fileExtension = file.name.split('.').pop().toLowerCase()
            const maxSize = 5120 * 1024 // 5120 KB = 5 MB en bytes
            // Validar extensión del archivo
            if (!allowedExtensions.includes(fileExtension)) {
                Swal.fire({
                    title: 'Tipo de archivo no permitido',
                    text: 'Solo se permiten archivos: jpg, jpeg, png, pdf, doc, docx.',
                    icon: 'error',
                    confirmButtonText: 'Ok'
                }).then(() => {
                    if (additionalSupportingRef.current) {
                        additionalSupportingRef.current.clear()
                        setAdditionalSupporting(null)
                    }
                })
                return
            }
            // Validar tamaño del archivo
            if (file.size > maxSize) {
                Swal.fire({
                    title: 'Archivo demasiado grande',
                    text: 'El tamaño máximo permitido es de 5 MB.',
                    icon: 'error',
                    confirmButtonText: 'Ok'
                }).then(() => {
                    if (additionalSupportingRef.current) {
                        additionalSupportingRef.current.clear()
                        setAdditionalSupporting(null)
                    }
                })
                return
            }
            setAdditionalSupporting(e.files[0])
        }
    }

    //* effects
    useEffect(() => {
        const initializePage = async () => {
            showLoader(true)
            window.innerWidth <= 1380 ? showNavbar(false) : showNavbar(true)
            changeTitle(infoPage.title)
            SaveRoute({
                routeInfo: infoPage.route,
                title: infoPage.title,
                role: infoPage.role
            })
            changeUserInfo({
                ...userInfo,
                role: infoPage.role
            })
            loadStates()
            if (caseId) {
                await loadCases()
                await loadNotesCases()
            }
            changeTitle(`Reportar Semilla | Solicitud No.${caseId}`)
            showLoader(false)
        }

        initializePage()
    }, [caseId])

    //* methods

    const loadStates = async () => {
        const { status, data } = await ConsumerAPI({
            url: `${process.env.NEXT_PUBLIC_API_URL}/gestor_semillas/estados/${caseId}`,
            method: 'GET'
        })
        if (status === 'success') {
            setStateOptions(data.estados.map(({ idEstado, nombreEstado }) => ({ value: idEstado, label: nombreEstado })))
            setTeamOptions(data.equipos.map(({ idEquipo, nombreEquipo }) => ({ value: idEquipo, label: nombreEquipo })))
            setAgentOptions(data.agentes.map(({ idAgente, nombreAgente }) => ({ value: idAgente, label: nombreAgente })))
        }

    }

    const loadCases = async () => {
        try {
            showLoader(true)

            const caseId = Number(params.case)

            if (!caseId) {
                console.error('No se encontró ID de caso')
                return
            }

            const response = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/gestor_semillas/caso_detalle/${caseId}`,
                method: 'GET',
            })

            const { data, status } = response
            if (status === 'success' && data.infoCase) {
                setCaseInfo(prev => ({
                    ...prev,
                    idCaso: caseId,
                    ...data.infoCase
                }))
                setSelectedState(data.infoCase.estado)
                setSelectedTeam(data.infoCase.equipo)
            }
        } catch (error) {
            console.error('Error loading cases:', error)
        } finally {
            showLoader(false)
        }
    }

    const loadNotesCases = async () => {
        try {
            showLoader(true)
            const caseId = Number(params.case)

            if (!caseId) {
                console.error('No se encontró ID de caso')
                return
            }

            const response = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/gestor_semillas/notas/${caseId}`,
                method: 'GET',
            })

            const { data, status } = response


            if (status === 'success' && Array.isArray(data)) {
                const notasTransformadas = data.map(nota => ({
                    id: nota.id,
                    usuario: `${nota.usuario_nombre} ${nota.usuario_apellido}`,
                    fecha: nota.fecha,
                    Notas: nota.texto,
                    isHidden: nota.oculta?.toUpperCase() === 'PRIVADA',
                    anterior: nota.anterior,
                    estadoActual: nota.nuevoEstado,
                    estadoAnterior: nota.anteriorEstado,
                    equipoActual: nota.equipo_gestor_actual,
                    equipoAnterior: nota.equipo_gestor_anterior,
                    tipo: nota.automatica ? 'automatica' : 'comentario',
                    agenteAnterior: nota.agente_anterior,
                    agenteActual: nota.agente_nuevo,

                    evidencias: nota.evidencias || [],
                }))

                setNotas(notasTransformadas)
            }

        } catch (error) {
            console.error('Error cargando notas del caso:', error)
        } finally {
            showLoader(false)
        }
    }

    const handleChange = (event, newValue) => {
        setActiveTab(newValue)
    }

    const [userRoles] = useState({
        isAgent: true,
        isDeveloper: false,
        isAdmin: false
    })

    const getNoteIcon = (note) => {
        const iconStyle = { fontSize: '16px' }

        if (note.isHidden) {
            return <VisibilityOff style={{ ...iconStyle, color: 'white' }} />
        }

        switch (note.tipo) {
            case 'comentario':
                return <Comment style={iconStyle} />
            case 'actualizacion':
                return <Update style={iconStyle} />
            case 'escalamiento':
                return <ArrowUpwardIcon style={iconStyle} />
            case 'resolucion':
                return <CheckCircleIcon style={{ ...iconStyle, color: '#4CAF50' }} />
            default:
                return <Notes style={iconStyle} />
        }
    }

    const templateMap = {
        '1': '<p>Cordial saludo,</p><p>Confirmamos que hemos recibido su caso y estamos trabajando en ello. Le informaremos pronto sobre los avances.</p><p>Saludos cordiales,</p>',
        '2': '<p>Cordial saludo,</p><p>Estimado(a),</p><p>Para avanzar con su solicitud necesitamos que nos proporcione la siguiente información adicional:</p><ul><li>Detalle específico del caso</li><li>Información complementaria necesaria</li></ul><p>Una vez recibamos esta información, procederemos inmediatamente con la atención de su caso.</p><p>Agradecemos su colaboración.</p><p>Atentamente,</p><p>Equipo de Soporte</p>',
        '3': '<p>Cordial saludo,</p><p>Estimado(a),</p><p>Tenemos el agrado de informarle que su casoha sido resuelto exitosamente.</p><p>Detalles de la solución:</p><ul><li>Se completó [acción realizada]</li><li>Se verificó [elemento verificado]</li></ul><p>Esperamos que la solución implementada satisfaga completamente sus necesidades. Si necesita cualquier aclaración o tiene alguna consulta adicional, no dude en comunicarse con nosotros.</p><p>Atentamente,</p><p>Equipo de Soporte</p>',
        '4': '<p>Cordial saludo,</p><p>Estimado(a),</p><p>Nos complace informarle que su registro ha sido completado exitosamente en nuestro sistema.</p><p>Detalles importantes:</p><ul><li>Sus credenciales de acceso han sido enviadas a su correo electrónico registrado</li><li>Por seguridad, le recomendamos cambiar su contraseña temporal al iniciar sesión por primera vez</li></ul><p>Si presenta alguna dificultad para acceder al sistema o tiene alguna consulta, no dude en contactarnos nuevamente.</p><p>Le damos la bienvenida a nuestra plataforma.</p><p>Atentamente,</p><p>Equipo de Soporte</p> ',
        '5': '<p>Cordial saludo,</p><p>Estimado(a),</p><p>Nos complace informarle que sus credenciales han sido actualizadas exitosamente en nuestro sistema.</p><p>Detalles importantes:</p><ul><li>Sus credenciales de acceso han sido enviadas a su correo electrónico registrado</li><li>Por seguridad, le recomendamos cambiar su contraseña temporal al iniciar sesión por primera vez</li></ul><p>Si presenta alguna dificultad para acceder al sistema o tiene alguna consulta, no dude en contactarnos nuevamente.</p><p>Le damos la bienvenida a nuestra plataforma.</p><p>Atentamente,</p><p>Equipo de Soporte</p>',
        '6': '<p>El casoha sido escalado al equipo de desarrollo para recibir atención especializada debido a la complejidad técnica requerida.</p><p>Detalles de la escalación:</p><ul><li>Se requiere intervención del área de desarrollo para resolver este caso</li><li>La escalación permitirá una solución más completa y especializada</li></ul><p>El equipo de desarrollo analizará el caso y procederá con la implementación de la solución correspondiente.</p>',
        '7': '<p>Se ha implementado la siguiente solución técnica para el caso</p><ul><li>Problema identificado: [descripción del problema]</li><li>Solución aplicada: [detalles de la implementación]</li><li>Cambios realizados: [listado de modificaciones]</li><li>Verificación: [pruebas realizadas]</li></ul><p>La solución ha sido probada y validada en el entorno correspondiente. El caso puede ser verificado y cerrado por el agente de soporte.</p><p>Notas adicionales para el equipo de soporte: [observaciones relevantes]</p>',
        '8': '<p>El casose devuelve al equipo de soporte por las siguientes razones:</p><ul><li>Análisis realizado: [resultado del análisis]</li><li>Motivo de devolución: [explicación detallada]</li><li>Recomendaciones: [sugerencias específicas]</li></ul><p>Acciones sugeridas para soporte:</p><ol><li>Verificar [elemento específico]</li><li>Solicitar al usuario [información faltante]</li><li>Considerar [alternativa propuesta]</li></ol><p>Esta devolución permitirá una atención más adecuada del caso desde el área de soporte.</p>',
        '9': '<p>Se ha implementado la siguiente solución:</p><ul><li>Descripción de la solución implementada</li><li>Pasos realizados</li></ul><p>El caso puede ser validado y cerrado por el agente de soporte.</p>',
        '10': '<p>El caso se devuelve al soporte por las siguientes razones:</p><ul><li>Motivo de devolución</li><li>Recomendaciones</li></ul>'
    }

    const getNoteCategoryOptions = () => [
        { label: 'Confirmación', value: 'confirmacion', icon: <CheckIcon fontSize="small" /> },
        { label: 'Solicitud info', value: 'solicitud_info', icon: <QuizIcon fontSize="small" /> },
        { label: 'Caso resuelto', value: 'caso_resuelto', icon: <CheckCircleIcon fontSize="small" /> },
        { label: 'Usuario registrado', value: 'usuario_registrado', icon: <PersonAddIcon fontSize="small" /> },
        { label: 'Usuario actualizado', value: 'usuario_actualizado', icon: <PersonAddIcon fontSize="small" /> },
        { label: 'Escalación', value: 'escalacion', icon: <ArrowUpwardIcon fontSize="small" /> },
        { label: 'Enviar solución', value: 'enviar_solucion_1', icon: <Check fontSize="small" /> },
        { label: 'Devolver caso', value: 'devolver_caso_1', icon: <ReplyIcon fontSize="small" /> },
        { label: 'Enviar solución', value: 'enviar_solucion_2', icon: <Check fontSize="small" /> },
        { label: 'Devolver caso', value: 'devolver_caso_2', icon: <ReplyIcon fontSize="small" /> },
    ]

    // Configuración del editor de texto enriquecido
    const editorHeader = (
        <div className={stylesPage.editorToolbar}>
            <span className='ql-formats'>
                <button className='ql-bold' aria-label='Bold'></button>
                <button className='ql-italic' aria-label='Italic'></button>
                <button className='ql-underline' aria-label='Underline'></button>
            </span>
            <span className='ql-formats'>
                <button className='ql-list' value='ordered' aria-label='Ordered List'></button>
                <button className='ql-list' value='bullet' aria-label='Bullet List'></button>
            </span>
            <span className='ql-formats'>
                <button className='ql-link' aria-label='Insert Link'></button>
                <button className='ql-image' aria-label='Insert Image'></button>
            </span>
            <span className='ql-formats'>
                <button className='ql-clean' aria-label='Remove Formatting'></button>
            </span>
        </div>
    )

    const handleClearEditor = () => {
        setEditorContent('')
        setEditorKey(prev => prev + 1)
        setSelectedNoteCategory(null)
        setIsInternalNote(false)
        setSelectedState(null)
    }

    const handleCancel = () => {
        router.push('/agente_incidencia')
    }

    const handleNoteCategoryChange = (e) => {
        const selectedValue = e.value
        setSelectedNoteCategory(selectedValue)

        const templateIndexMap = {
            confirmacion: '1',
            solicitud_info: '2',
            caso_resuelto: '3',
            usuario_registrado: '4',
            usuario_actualizado: '5',
            escalacion: '6',
            enviar_solucion_1: '7',
            devolver_caso_1: '8',
            enviar_solucion_2: '9',
            devolver_caso_2: '10'
        }

        const templateId = templateIndexMap[selectedValue]
        const content = templateMap[templateId] || ''

        setEditorContent(content)
        setEditorKey(prev => prev + 1)
    }


    const handleChangeAgent = async () => {
        if (!selectedAgent) {
            setModalVisible(false)
            Swal.fire({
                icon: 'warning',
                title: 'Seleccionar Agente',
                text: 'Debes seleccionar un agente para cambiarlo.',
            })

            return
        }

        showLoader(true)

        const formDataBody = new FormData()
        formDataBody.append('caso_id', caseId)
        formDataBody.append('agente_nuevo', selectedAgent)

        ConsumerAPIFormData({
            url: `${process.env.NEXT_PUBLIC_API_URL}/gestor_semillas/cambiar-agente`,
            method: 'POST',
            body: formDataBody,
            isFormData: true,
        }).then(({ status, message }) => {
            if (status === 'success') {
                Swal.fire({
                    icon: 'success',
                    title: 'Agente cambiado correctamente',
                    showConfirmButton: false,
                    timer: 1500,
                })

            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error al cambiar agente',
                    text: message,
                })
            }
        }).catch(error => {
            showLoader(false)
            setModalVisible(false)
            console.error('Error al cambiar agente:', error)
            Swal.fire({
                icon: 'error',
                title: 'Error al cambiar agente',
                text: 'Ocurrió un error al intentar cambiar el agente.',
            })
        })

        setModalVisible(false)
        await loadCases()
        await loadNotesCases()
        await loadStates()

        showLoader(false)
    }


    const handleAddNote = async () => {
        const stripHtml = (html) => {
            const tmp = document.createElement('DIV')
            tmp.innerHTML = html
            return tmp.textContent || tmp.innerText || ''
        }

        const strippedText = stripHtml(editorContent)

        if (!strippedText.trim()) {
            Swal.fire({
                icon: 'warning',
                title: 'Campos incompletos',
                text: 'Debes escribir una nota.',
            })
            return
        }

        if (selectedState === null || selectedTeam === null) {
            Swal.fire({
                icon: 'warning',
                title: 'Campos incompletos',
                text: 'Debes seleccionar un estado o un equipo gestor.',
            })
            return
        }

        const casoId = Number(caseId)
        if (!casoId || isNaN(casoId)) {
            console.error('ID de caso inválido:', caseId)
            Swal.fire({
                icon: 'error',
                title: 'Error al enviar nota',
                text: 'No se pudo obtener el ID del caso.',
            })
            return
        }

        showLoader(true)

        const formDataBody = new FormData()
        if (additionalSupporting) {
            formDataBody.append('note_supporting', additionalSupporting)
        }
        formDataBody.append('caso_id', casoId)
        formDataBody.append('nota', editorContent)
        formDataBody.append('equipo_gestor', selectedTeam)

        if (selectedState) {
            formDataBody.append('not_estado_nuevo', selectedState)
        }
        if (isInternalNote) {
            formDataBody.append('oculta', '1')
        }

        const { status, message } = await ConsumerAPIFormData({
            url: `${process.env.NEXT_PUBLIC_API_URL}/gestor_semillas/add-note`,
            method: 'POST',
            body: formDataBody,
            isFormData: true,
        })

        showLoader(false)

        if (status === 'error') {
            console.error('Error del backend:', message)
            Swal.fire({
                icon: 'error',
                title: 'Error al añadir nota',
                text: message,
            })
            return
        }

        Swal.fire({
            icon: 'success',
            title: 'Nota añadida correctamente',
            showConfirmButton: false,
            timer: 1500,
        })

        handleAdditionalSupporting()
        setEditorContent('')
        setEditorKey(prev => prev + 1)
        setSelectedNoteCategory(null)
        setIsInternalNote(false)
        setSelectedState(null)
        await loadNotesCases()
        await loadCases()
        await loadStates()
    }

    const capitalizarPrimeraLetra = (str) => {
        if (str) {
            return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
        }
        return ''
    }

    //* render
    return (
        <section>
            <section className={stylesPage.sectionShadow}>
                <section className={stylesPage.sectionDetalle}>
                    <div className={stylesPage.sectionTitle}>
                        <h2> <InfoOutlinedIcon /> Detalles del Caso</h2>
                        <Divider sx={{ my: 3 }} />

                    </div>
                    <div className={`${stylesPage.gridTop} ${stylesPage.caseInfo} `}>
                        <div className={stylesPage.gridItem}>
                            <span className={stylesPage.label}>
                                <FingerprintIcon fontSize="small" className={stylesPage.icon} /> No. Caso:
                            </span>
                            <span className={stylesPage.value}>{caseInfo.idCaso}</span>
                        </div>
                        <div className={stylesPage.gridItem}>
                            <span className={stylesPage.label}>
                                <BlurCircularIcon fontSize="small" className={stylesPage.icon} /> Semilla:
                            </span>
                            <span className={stylesPage.value}>{caseInfo.semilla}</span>
                        </div>
                        <div className={stylesPage.gridItem}>
                            <span className={stylesPage.label}>
                                <FlagIcon fontSize="small" className={stylesPage.icon} /> Ambiente:
                            </span>
                            <span className={stylesPage.value}>{caseInfo.ambiente}</span>
                        </div>
                        <div className={stylesPage.gridItem}>
                            <span className={stylesPage.label}>
                                <PersonIcon fontSize="small" className={stylesPage.icon} /> Area Tecnológica:
                            </span>
                            <span className={stylesPage.value}>{caseInfo.area}</span>
                        </div>
                        <div className={stylesPage.gridItem}>
                            <span className={stylesPage.label}>
                                <ControlCameraIcon fontSize="small" className={stylesPage.icon} /> Familia:
                            </span>
                            <span className={stylesPage.value}>{caseInfo.familia}</span>
                        </div>
                        <div className={stylesPage.gridItem}>
                            <span className={stylesPage.label}>
                                <GamepadIcon fontSize="small" className={stylesPage.icon} /> Ambiente:
                            </span>
                            <span className={stylesPage.value}>{caseInfo.ambiente}</span>
                        </div>
                        <div className={stylesPage.gridItem}>
                            <span className={stylesPage.label}>
                                <MergeTypeIcon fontSize="small" className={stylesPage.icon} /> Programa:
                            </span>
                            <span className={stylesPage.value}>{caseInfo.programa}</span>
                        </div>
                        <div className={stylesPage.gridItem}>
                            <span className={stylesPage.label}> <PersonIcon fontSize="small" className={stylesPage.icon} /> Quién Escaló Caso:</span>
                            <span className={stylesPage.value}>{caseInfo.agenteEscalo}</span>
                        </div>
                    </div>

                    <Divider sx={{ my: 3 }} />

                    <div className={stylesPage.gridTop}>

                        <div className={stylesPage.gridItem}>
                            <span className={stylesPage.label}>
                                <EventIcon fontSize="small" className={stylesPage.icon} /> Fecha de Registro:
                            </span>
                            <span className={stylesPage.value}>{caseInfo.fechaRegistro}</span>
                        </div>
                        <div className={stylesPage.gridItem}>
                            <span className={stylesPage.label}>
                                <AssignmentLateIcon fontSize="small" className={stylesPage.icon} /> Situación Verificada por el Agente:
                            </span>
                            <span className={stylesPage.value}>
                                {DOMPurify.sanitize(caseInfo.descripcionError || '', { ALLOWED_TAGS: [] })}</span>
                        </div>
                        <div className={stylesPage.gridItem}>
                            <span className={stylesPage.label}>
                                <GroupsIcon fontSize="small" className={stylesPage.icon} /> Equipo Atendiendo el Caso:
                            </span>
                            <span className={stylesPage.value}>{caseInfo.equipo}</span>
                        </div>
                        <div className={stylesPage.gridItem}>
                            <span className={stylesPage.label}>
                                <MergeTypeIcon fontSize="small" className={stylesPage.icon} /> Estado:
                            </span>
                            <span className={stylesPage.value}>{caseInfo.estado}</span>
                        </div>
                        <div className={stylesPage.gridItem}>
                            <span className={stylesPage.label}>
                                <PersonIcon fontSize="small" className={stylesPage.icon} /> Agente Atendiendo el Caso:
                            </span>
                            <span className={stylesPage.value}>{caseInfo.agente}</span>
                        </div>


                    </div>
                </section>

                {/* <Divider sx={{ my: 3 }} />  */}

                <section className={stylesPage.sectionShadow}>
                    {/* Botones */}
                    <div className={stylesPage.sectionTitle}>
                        <h2> <GavelIcon /> Acciones del Caso</h2>
                        <Divider sx={{ my: 3 }} />

                    </div>
                    <div className={stylesPage.actionBtns}>
                        <Button
                            label="Cambiar Agente"
                            outlined
                            className={stylesPage.actionBtn}
                            onClick={() => setModalVisible(true)}
                        />
                        <Button
                            label="Enviar Email con Documentación"
                            outlined
                            className={stylesPage.actionBtn}
                            onClick={handleChangeAgent}
                        />
                    </div>
                </section>

                {/* Sección de Notas */}
                <section className={stylesPage.sectionShadow}>
                    <div className={stylesPage.sectionTitle}>
                        <h2> <TextSnippetIcon /> Notas del Caso</h2>
                        <Divider sx={{ my: 3 }} />

                    </div>
                    <section>
                        <section>
                            <Tabs
                                value={activeTab}
                                onChange={handleChange}
                                aria-label="Tabs ejemplo"
                                className="Tabs"
                                variant="fullWidth"
                                TabIndicatorProps={{ style: { backgroundColor: 'var(--text-color-secondary)', height: 2 } }}
                            >
                                <Tab
                                    sx={{
                                        '&.Mui-selected': {
                                            color: 'var(--text-color-secondary)',
                                        },
                                        '&:hover': {
                                            color: 'black',
                                            backgroundColor: 'rgba(0,0,0,0.05)',
                                        },
                                    }}
                                    label={
                                        <div className="tab-label-container">
                                            <EventIcon fontSize='small' className={stylesPage.iconoTab} />
                                            <span className="tab-text-secondary">Historial</span>
                                            <Chip
                                                label={notas.length}
                                                size="small"
                                                className="tab-chip"
                                            />
                                        </div>
                                    }
                                    className="custom-tab"
                                />
                                <Tab
                                    disableRipple
                                    className={`Tab ${activeTab === 1 ? 'selected' : ''}`}
                                    sx={{
                                        '&.Mui-selected': {
                                            color: 'var(--text-color-secondary)',
                                        },
                                        '&:hover': {
                                            color: 'black',
                                            backgroundColor: 'rgba(0,0,0,0.05)',
                                        },
                                    }}
                                    label={
                                        <div className="tab-label-container">
                                            <AddCircleIcon fontSize='small' className={stylesPage.iconoTab} />
                                            <span className="tab-text-secondary">Agregar Comentarios</span>
                                        </div>
                                    }
                                />
                            </Tabs>

                            <div style={{ marginTop: '1rem' }}>
                                {activeTab === 0 && (
                                    <div className={stylesPage.historialContainer}>

                                        {/* Contenido del historial */}
                                        {notas.length > 0 ? (
                                            <div>
                                                {notas
                                                    .filter(note => {
                                                        // Filtro según roles de usuario
                                                        if (!userRoles.isAgent && !userRoles.isDeveloper && !userRoles.isAdmin) {
                                                            return !note.isHidden
                                                        }
                                                        return true
                                                    })
                                                    .map((note) => (
                                                        <div
                                                            key={note.id}
                                                            className={`${stylesPage.timelineItem} ${note.isHidden ? stylesPage.hiddenNote : ''}`}
                                                        >
                                                            <div className={stylesPage.timelineMarker}>
                                                                {getNoteIcon(note)}
                                                            </div>
                                                            <div className={stylesPage.timelineContent}>
                                                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                                    <strong >{note.usuario}</strong>
                                                                    <small style={{ color: '#757575' }}>{note.fecha}</small>
                                                                </div>

                                                                <div className={stylesPage.gridTop}>

                                                                    <div className={`${stylesPage.gridItem} ${stylesPage.gridNote}`}>
                                                                        <span className={stylesPage.labelNote}>
                                                                            <BookmarkBorderIcon className={stylesPage.iconNote} /> Estado Anterior: {capitalizarPrimeraLetra(note.estadoAnterior)}
                                                                        </span>
                                                                        <span className={stylesPage.labelNote}>
                                                                            <PersonOutlineIcon className={stylesPage.iconNote} /> Agente Anterior: {capitalizarPrimeraLetra(note.agenteAnterior)}
                                                                        </span>
                                                                        <span className={stylesPage.labelNote}>
                                                                            <PeopleOutlineIcon className={stylesPage.iconNote} /> Equipo Anterior: {capitalizarPrimeraLetra(note.equipoAnterior)}
                                                                        </span>
                                                                    </div>
                                                                    <div className={`${stylesPage.gridItem} ${stylesPage.gridNote}`}>
                                                                        <span className={stylesPage.labelNote}>
                                                                            <BookmarkBorderIcon className={stylesPage.iconNote} /> Estado Actual: {capitalizarPrimeraLetra(note.estadoActual)}
                                                                        </span>
                                                                        <span className={stylesPage.labelNote}>
                                                                            <PersonOutlineIcon className={stylesPage.iconNote} /> Agente Actual: {capitalizarPrimeraLetra(note.agenteActual)}
                                                                        </span>
                                                                        <span className={stylesPage.labelNote}>
                                                                            <PeopleOutlineIcon className={stylesPage.iconNote} /> Equipo Actual: {capitalizarPrimeraLetra(note.equipoActual)}
                                                                        </span>
                                                                    </div>
                                                                </div>



                                                                {/* <div style={{ display: 'flex', justifyContent: 'flex-star' }}>
                                                                    <span>Estado Anterior: {capitalizarPrimeraLetra(note.estadoAnterior) || 'N/A'}</span>
                                                                    <br />
                                                                    <span className={stylesPage.teamTitle}>Estado Actual: {capitalizarPrimeraLetra(note.estadoActual)}</span>
                                                                </div>
                                                                <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                                                                    <span>Equipo Gestor Anterior: {capitalizarPrimeraLetra(note.equipoAnterior) || 'N/A'}</span>
                                                                    <br />
                                                                    <span className={stylesPage.teamTitle}>Equipo Gestor Actual: {capitalizarPrimeraLetra(note.equipoActual) || 'N/A'}</span>
                                                                </div> */}





                                                                {/* Comentario */}
                                                                <div
                                                                    dangerouslySetInnerHTML={{ __html: note.Notas }}
                                                                    style={{ marginTop: '0.5rem', marginLeft: '1rem' }}
                                                                />

                                                                {/* Botones o links para evidencias */}
                                                                {note.evidencias && note.evidencias.length > 0 && (
                                                                    <div style={{ marginTop: '0.75rem' }}>
                                                                        <strong>Documentos soporte:</strong>
                                                                        <ul style={{ paddingLeft: '1rem', marginTop: '0.25rem' }}>
                                                                            {note.evidencias.map((archivo, index) => {
                                                                                if (!archivo) return null

                                                                                const claseBoton = note.isHidden
                                                                                    ? stylesPage.buttonOculta
                                                                                    : stylesPage.buttonVisible

                                                                                return (
                                                                                    <li key={index} style={{ marginTop: '0.5rem' }}>
                                                                                        <Button
                                                                                            label="Ver documento"
                                                                                            className={`${stylesPage.actionBtn} ${claseBoton}`}
                                                                                            size="small"
                                                                                            outlined
                                                                                            link
                                                                                            target="_blank"
                                                                                            rel="noopener noreferrer"
                                                                                            onClick={() => {
                                                                                                const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/api\/?$/, '')
                                                                                                window.open(`${baseUrl}/${archivo}`, '_blank')
                                                                                            }}
                                                                                        />
                                                                                    </li>
                                                                                )
                                                                            })}
                                                                        </ul>
                                                                    </div>
                                                                )}


                                                                {/* Nota oculta */}
                                                                {note.isHidden && (
                                                                    <Chip
                                                                        label="Nota oculta"
                                                                        size="small"
                                                                        sx={{
                                                                            mt: 1,
                                                                            bgcolor: 'var(--text-color-secondary)',
                                                                            fontSize: '0.75rem',
                                                                        }}
                                                                    />
                                                                )}

                                                            </div>
                                                        </div>
                                                    ))
                                                }
                                            </div>
                                        ) : (
                                            <div className={stylesPage.emptyNotes}>
                                                <Comment sx={{ fontSize: 60, mb: 1, color: 'text.disabled' }} />
                                                <Typography variant="h6" color="textSecondary">Sin notas</Typography>
                                                <Typography variant="body2">Este caso aún no tiene notas o comentarios.</Typography>
                                            </div>
                                        )}
                                    </div>
                                )}
                                {activeTab === 1 &&
                                    <div>
                                        <div className={stylesPage.sectionTitle}>
                                            <h3 className={stylesPage.label} >Plantillas rápidas</h3>

                                            {/* Selector de categoría de nota */}
                                            <div className={stylesPage.selectContainer}>
                                                <div className={stylesPage.selectContainer}>
                                                    <Dropdown
                                                        appendTo="self"
                                                        value={selectedNoteCategory}
                                                        options={getNoteCategoryOptions()}
                                                        onChange={handleNoteCategoryChange}
                                                        placeholder="Seleccione una plantilla de la nota"
                                                        className={`${stylesPage.select} ${stylesPage.selectInput}`}
                                                        optionLabel="label"
                                                        valueTemplate={(option) => (
                                                            option ? (
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                                    {option.icon}
                                                                    <span>{option.label}</span>
                                                                </div>
                                                            ) : 'Seleccione una plantilla de la nota'
                                                        )}
                                                        itemTemplate={(option) => (
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                                {option.icon}
                                                                <span>{option.label}</span>
                                                            </div>
                                                        )}
                                                    />
                                                </div>

                                            </div>

                                            <h3 >Nuevo comentario</h3>
                                            <br />
                                            <div className={stylesPage.editorContainer}>
                                                <Editor
                                                    key={`editor-${editorKey}`}
                                                    ref={editorRef}
                                                    value={editorContent}
                                                    onTextChange={(e) => {
                                                        setEditorContent(e.htmlValue)
                                                    }}
                                                    style={{ height: '200px' }}
                                                    headerTemplate={editorHeader}
                                                    placeholder="Escriba aquí su comentario del caso..."
                                                />
                                            </div>

                                            <div className={stylesPage.rowContainer}>
                                                {/* Componente para subir archivos */}
                                                <div className={stylesPage.uploadContainer}>
                                                    <FileUpload
                                                        mode='basic'
                                                        name='additional-supporting'
                                                        className={`${stylesPage['file-upload']} p-fileupload-basic`}
                                                        id='additional-supporting'
                                                        customUpload
                                                        ref={additionalSupportingRef}
                                                        onClick={handleAdditionalSupporting}
                                                        accept='image/*,application/pdf,.doc,.docx'
                                                        auto={false}
                                                        onSelect={onFileSelect}
                                                        chooseLabel='Elegir archivos'
                                                        // chooseIcon={false}
                                                        maxFileSize={5120 * 1024}
                                                        chooseOptions={{
                                                            className: stylesPage.fileBtn
                                                        }}
                                                    />
                                                </div>

                                                {/* Selector de estado */}
                                                <div className={stylesPage.selectContainer} style={{ flex: 2, minWidth: '250px' }}>
                                                    <Dropdown
                                                        appendTo="self"
                                                        value={selectedState}
                                                        options={stateOptions}
                                                        onChange={e => setSelectedState(e.value)}
                                                        placeholder="Nuevo Estado"
                                                        className={`${stylesPage.select} ${stylesPage.selectInput}`}
                                                    />
                                                </div>
                                                <div className={stylesPage.selectContainer} style={{ flex: 2, minWidth: '250px' }}>
                                                    <Dropdown
                                                        appendTo="self"
                                                        value={selectedTeam}
                                                        options={teamOptions}
                                                        onChange={e => setSelectedTeam(e.value)}
                                                        placeholder="Nuevo Equipo Gestor"
                                                        className={`${stylesPage.select} ${stylesPage.selectInput}`}
                                                    />
                                                </div>

                                                {/* Checkbox para nota interna */}
                                                <div className={`${stylesPage.checkboxContainer} ${stylesPage.checkboxForceVisible}`}>
                                                    <Checkbox
                                                        inputId="internalNote"
                                                        checked={isInternalNote}
                                                        onChange={e => setIsInternalNote(e.checked)}
                                                    />
                                                    <label htmlFor="internalNote" className={stylesPage.checkboxLabel}>
                                                        Nota interna
                                                    </label>
                                                </div>

                                            </div>

                                            {/* Botones */}
                                            <div className={stylesPage.actionBtns}>
                                                <Button
                                                    label="Radicar Nota"
                                                    outlined
                                                    className={stylesPage.actionBtn}
                                                    onClick={handleAddNote}
                                                />

                                                <Button
                                                    label="Limpiar"
                                                    outlined
                                                    className={stylesPage.actionBtn}
                                                    onClick={handleClearEditor}
                                                />

                                                <Button
                                                    label="Cancelar"
                                                    outlined
                                                    className={stylesPage.actionBtn}
                                                    onClick={handleCancel}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                }
                            </div>
                        </section>
                    </section>
                </section>
            </section>

            <section>

            </section>

            <Dialog
                visible={modalVisible}
                style={{ width: '50vw' }}
                onHide={() => setModalVisible(false)}
                modal
                className={stylesPage.modalPrincipal}
            >
                <div className={stylesPage.modal}>
                    <h4><span className={stylesPage.casoSpan}> <PersonIcon fontSize="small" className={stylesPage.icon} />Seleccione el nuevo agente que atenderá el </span> <span className={stylesPage.caso}>caso No.{caseInfo.idCaso}</span> </h4>
                    <br />
                    <p className={stylesPage.errorDialog}><strong >Cambio de Agente</strong></p>
                    <div className={stylesPage.textDialog}>
                        <div className={stylesPage.gridItemAgent}>
                            <h4> <HdrWeakIcon fontSize="small" className={stylesPage.icon} />Agente Actual : </h4>
                            <br />
                            <p>{caseInfo.agente}</p>
                        </div>
                        <div className={stylesPage.gridItemAgent}>
                            <h4><HdrWeakIcon fontSize="small" className={stylesPage.icon} />Agente Cambio : </h4>
                            <br />
                            <Dropdown
                                appendTo="self"
                                value={selectedAgent}
                                options={agentOptions}
                                onChange={e => setSelectedAgent(e.value)}
                                placeholder="Nuevo Agente"
                                className={`${stylesPage.select} ${stylesPage.selectInput}`}

                            />
                        </div>
                    </div>
                    <br />
                    <div className={stylesPage.botonCambioAgente}>
                        <Button
                            label="Cambiar Agente"
                            outlined
                            className={stylesPage.actionBtn}
                            onClick={handleChangeAgent}
                        />
                    </div>
                </div>


            </Dialog>
        </section>


    )
}

TestPage.propTypes = {
    infoPage: PropTypes.object
}

export default TestPage