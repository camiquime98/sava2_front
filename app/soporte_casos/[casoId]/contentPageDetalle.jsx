'use client'
import { Checkbox } from 'primereact/checkbox'
import { useState, useEffect, useContext, useRef } from 'react'
import { Card } from 'primereact/card'
import PropTypes from 'prop-types'
import { Timeline } from 'primereact/timeline'
import { Badge } from 'primereact/badge'
import { Button } from 'primereact/button'
import { Dropdown } from 'primereact/dropdown'
import { Tag } from 'primereact/tag'
import { TabView, TabPanel } from 'primereact/tabview'
import { ProgressSpinner } from 'primereact/progressspinner'
import { Panel } from 'primereact/panel'
import { Toast } from 'primereact/toast'
import { confirmDialog } from 'primereact/confirmdialog'
import { Editor } from 'primereact/editor'
import AppContext from '@/context/appContext'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import SaveRoute from '@/components/protectedRoute/saveRoute'
import Swal from 'sweetalert2'
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward'
import CommentIcon from '@mui/icons-material/Comment'
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded'
import FeedRoundedIcon from '@mui/icons-material/FeedRounded'
import stylesDetail from './detallePage.module.css'
import { useRouter } from 'next/navigation'
import React from 'react'
import {
    Description as DescriptionIcon,
    Assignment as AssignmentIcon,
    Event as EventIcon,
    Person as PersonIcon,
    Phone as PhoneIcon,
    Email as EmailIcon,
    Map as MapIcon,
    PersonAdd as PersonAddIcon,
    Work as WorkIcon,
    LocationOn as LocationOnIcon,
    Badge as BadgeIcon,
    Info as InfoIcon,
    CheckCircle as CheckCircleIcon,
    Link as LinkIcon,
    Cancel as CancelIcon,
    QuestionAnswer as QuestionAnswerIcon,
    HourglassEmpty as HourglassEmptyIcon,
    HighlightOff as HighlightOffIcon,
    Reply as ReplyIcon,  
    Block as BlockIcon,
    ManageAccounts as ManageAccountsIcon,
} from '@mui/icons-material'

function ContentPageDetalle({ casoUrl, infoPage = { title: 'Detalle de caso', route: '/caso_detalle/' } }) {
    // Contexto
    const { changeTitle, showNavbar, showLoader } = useContext(AppContext.Context)
    const { appState } = useContext(AppContext.Context)
    const { userInfo } = appState
    const router = useRouter()
    const [isAuthorized, setIsAuthorized] = useState(false)
    // Estados
    const [caseDetails, setCaseDetails] = useState(null)
    const [notes, setNotes] = useState([])
    const [newNote, setNewNote] = useState('')
    const [mailSms, setmailSms] = useState('')
    const [selectedStatus, setSelectedStatus] = useState(null)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isNotaOculta, setIsNotaOculta] = useState(false)
    const [activeTab, setActiveTab] = useState(0)
    const apiUrl = process.env.NEXT_PUBLIC_API_URL.slice(0, -3)
    const toast = useRef(null)
    const [toastReady, setToastReady] = useState(false)
    const editorRef = useRef(null)
    const [accionDesarrollador, setAccionDesarrollador] = useState(null)
    const [userRoles, setUserRoles] = useState({
        isAgent: false,
        isDeveloper: false,
        isAdmin: false
    })
    const isCaseClosed = () => {
        return caseDetails.sc_estado_caso == '7'
    }
    // Añadir en el useEffect que carga los datos iniciales
    useEffect(() => {
        if (userInfo && userInfo.roles) {
            
            setUserRoles({
                isAgent: userInfo.roles.some(role => role.url === 'soporte_casos'),
                isDeveloper: userInfo.roles.some(role => role.url === 'soporte_casos'),
                isAdmin: userInfo.roles.some(role => role.role === 'Administrador')
            })
        }
    }, [userInfo])
    const handleStatusChange = (e) => {
        // Si e es un evento (desde el dropdown)
        if (e && e.value !== undefined) {
            console.log('Estado seleccionado desde dropdown:', e.value)
            setSelectedStatus(e.value)
        } 
        // Si e es directamente un valor (string)
        else {
            console.log('Estado seleccionado directamente:', e)
            setSelectedStatus(e)
        }
    }

    const statusOptions = [
        { label: 'Abierto', value: '1' },
        { label: 'En proceso', value: '2' },
        ...(userRoles.isAgent || userRoles.isAdmin) && caseDetails?.sc_tipo_incidencia == 'SOPORTE'
            ? [{ label: 'Escalado', value: '3' }]
            : [],
        { label: 'Pendiente usuario', value: '4' },
        { label: 'Solucionado', value: '6' },
        { label: 'Anulado', value: '8' }

    ]
    

    // Mapeo de estados a colores y severities para mostrar visualmente
    const getStatusSeverity = (statusId) => {
        
        
        // Convertir a string para comparación consistente
        const status = String(statusId)
        
        switch (status) {
        case '1': // Abierto
            return 'info'
        case '2': // En proceso
            return 'warning'
        case '3': // Escalado
            return 'danger'
        case '4': // Pendiente usuario
            return 'warning'
        case '6': // Solucionado
            return 'success'
        default: // Estado desconocido
        
            return 'info'
        }
    }

    const getTemplateIcon = (statusId) => {
        const status = String(statusId)
        switch (status) {
        case '1': // Abierto
            return 'pi pi-angle-double-right'
        case '2': // En proceso
            return 'pi pi-sync'
        case '3': // Escalado
            return 'pi-user-plus'
        case '4': // Pendiente usuario
            return 'pi pi-user'
        case '6': // Solucionado
            return 'pi pi-check-circle'
        default: // Estado desconocido
            return 'pi pi-info-circle'
        }
    }
    

    // Efectos
    useEffect(() => {
        const initPage = async () => {
            try {
                showLoader(false)
                window.innerWidth <= 1380 ? showNavbar(false) : showNavbar(true)
                changeTitle(infoPage.title)
                SaveRoute({
                    routeInfo: infoPage.route,
                    title: infoPage.title
                })
            } catch (error) {
                console.error('Error inicializando la página:', error)
                Swal.fire({
                    title: 'Error',
                    text: 'No se pudieron cargar los datos iniciales',
                    icon: 'error'
                })
            } finally {
                showLoader(false)
            }
        }

        initPage()
    }, [])

    // Set toast as ready after component is mounted
    useEffect(() => {
        setToastReady(true)
    }, [])

    useEffect(() => {
        if (toastReady && casoUrl.casoId) {
            loadCaseDetails()
            loadCaseNotes()
        }
    }, [casoUrl.casoId, toastReady])

    // Métodos
    const showToast = (severity, summary, detail) => {
        if (toast.current) {
            toast.current.show({
                severity,
                summary,
                detail,
                life: 3000
            })
        } else {
            console.log(`${severity}: ${summary} - ${detail}`)
        }
    }

    const loadCaseDetails = async () => {
        showLoader(false)
        try {
            const { status, message, data } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/soporte/solicitudes/detalle/${casoUrl.casoId}`,
                method: 'GET'
            })

            if (status === 'error') {
                router.push('/soporte_casos/')
                showToast('error', 'Error', message)
                return
            }

            setCaseDetails(data)
            setSelectedStatus(statusOptions.find(option => option.value === data.sc_estado_caso))
            setIsAuthorized(true)
        } catch (error) {
            console.error('Error cargando detalles del caso:', error)
        } finally {
            showLoader(false)
        }
    }
    const determineNoteTypeId = (selectedStatusValue) => {
        // Asegurarse de que estamos trabajando con el valor y no con el objeto completo
        const statusValue = typeof selectedStatusValue === 'object'
            ? selectedStatusValue.value
            : selectedStatusValue

        // Si el estado es "Escalado" (valor 3), asignar tipo_razon_nota_id = 3
        if (statusValue === '3') {
            return 3
        }

        // Para todos los demás estados, usar tipo_razon_nota_id = 1
        return 1
    }
    const loadCaseNotes = async () => {
        try {
            const { status, message, data } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/soporte/solicitudes/notas/${casoUrl.casoId}`,
                method: 'GET'
            })

            if (status === 'error') {
                showToast('error', 'Error', message)
                return
            }

            setNotes(data)
        } catch (error) {
            console.error('Error cargando notas del caso:', error)
        }
    }
    const handleAddNote = async () => {
        if (isCaseClosed()) {
            showToast('error', 'Operación no permitida', 'Este caso está cerrado definitivamente y no permite agregar más comentarios.')
            return
        }
        if (!newNote.trim()) {
            showToast('warn', 'Advertencia', 'El comentario no puede estar vacío')
            return
        }

        // Verificar si se necesita el mensaje de correo
        if (caseDetails?.sc_soporte_tipo_funcionalidad_id === 2 &&
            (selectedStatus?.value === '6' || (typeof selectedStatus === 'string' && selectedStatus === '6'))) {
            if (!mailSms.trim()) {
                showToast('warn', 'Advertencia', 'El mensaje de correo no puede estar vacío')
                return
            }
        }

        if (!selectedStatus) {
            showToast('warn', 'Advertencia', 'Debe seleccionar un estado para el caso')
            return
        }

        setIsSubmitting(true)

        try {
            // Determinar el tipo_razon_nota_id basado en el estado seleccionado
            const noteTypeId = determineNoteTypeId(selectedStatus)

            // Asegurarse de que estado_caso_id sea el valor correcto
            const statusValue = typeof selectedStatus === 'object'
                ? selectedStatus.value
                : selectedStatus

            // Determinar si estamos escalando el caso
            const isEscalating = accionDesarrollador === 'escalado' || statusValue === '3'

            const body = {
                caso_id: casoUrl.casoId,
                usuario_id: userInfo.id,
                descripcion: newNote,
                mensaje_correo: mailSms,
                tipo_razon_nota_id: noteTypeId,
                nota_oculta: isNotaOculta ? 1 : 0,
                estado_caso_id: statusValue,
                accion_desarrollador: accionDesarrollador,
                escalar_caso: isEscalating ? 1 : 0,
                usuario_final: false
            }

            const { status, message } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/soporte/solicitudes/agregar_nota`,
                method: 'POST',
                body
            })

            if (status === 'error') {
                showToast('error', 'Error', message)
                return
            }

            showToast('success', 'Éxito', 'Nota agregada correctamente')

            // Recargar notas y detalles del caso
            loadCaseNotes()
            loadCaseDetails()
            setNewNote('')
            setmailSms('')
            setAccionDesarrollador(null) // Resetear la acción de desarrollador
            setActiveTab(0)  // Cambiar a la pestaña de historial después de añadir una nota
        } catch (error) {
            console.error('Error agregando nota:', error)
            showToast('error', 'Error', 'No se pudo agregar la nota')
        } finally {
            setIsSubmitting(false)
        }
    }

    const confirmStatusChange = () => {
        if (isCaseClosed()) {
            showToast('error', 'Operación no permitida', 'Este caso está cerrado definitivamente y no permite realizar cambios.')
            return
        }
        if (caseDetails?.sc_estado_caso === '6') {
            confirmDialog({
                message: 'Este caso ya está solucionado. ¿Estás seguro de que deseas reabrirlo?',
                header: 'Confirmación',
                icon: 'pi pi-exclamation-triangle',
                acceptLabel: 'Sí, reabrir',
                rejectLabel: 'Cancelar',
                accept: handleAddNote
            })
        } else if (selectedStatus?.value === '6') {
            confirmDialog({
                message: '¿Estás seguro de que deseas marcar este caso como solucionado?',
                header: 'Confirmación',
                icon: 'pi pi-exclamation-triangle',
                acceptLabel: 'Sí, marcar como solucionado',
                rejectLabel: 'Cancelar',
                accept: handleAddNote
            })
        } else {
            handleAddNote()
        }
    }

    // Obtener el nombre del estado a partir del ID
    const getStatusName = (statusId) => {
        const status = statusOptions.find(option => option.value === statusId)
        return status ? status.label : 'Estado desconocido'
    }

    // Obtener icono para la línea de tiempo según el tipo de nota y estado
    // Obtener icono para la línea de tiempo según el tipo de nota y estado
    const getNoteTimelineIcon = (note) => {
                
        // Obtener el estado del caso
        const statusId = note.snc_estado_caso_id || note.estado_caso?.id || ''
        const status = String(statusId)
        // Prioridad 1: Estado del caso
        switch (status) {
        case '8': // Anulado
            return <BlockIcon  style={{ color: '#ef4444' }} />
        case '7' : // Cerrado
            return <HighlightOffIcon style={{ color: '#ef4444' }} />
        case '6': // Solucionado
            return <CheckCircleIcon style={{ color: '#22c55e' }} />
        case '5': // Anulado
            return <CancelIcon style={{ color: '#ef4444' }} />
        case '4': // Pendiente usuario
            return <QuestionAnswerIcon style={{ color: '#a855f7' }} />
        case '3': // Escalado
            return <ArrowUpwardIcon style={{ color: '#ef4444' }} />
        case '2': // En progreso
            return <HourglassEmptyIcon style={{ color: '#f59e0b' }} />
        case '1': // Abierto
            return <InfoIcon style={{ color: '#0ea5e9' }} />
        }
            
        if (note.tipo_razon_nota.strn_estado === '2') 
        {
            return <ManageAccountsIcon style={{ color: '#0ea5e9' }} />
        }

        // Por defecto: Icono de comentario genérico
        return <CommentIcon style={{ color: '#6366f1' }} />
    }

    // Plantilla para las notas en el Timeline
    const noteTemplate = (note) => {
        // Determinar si es una nota oculta
        const isHiddenNote = note.snc_nota_oculta === 1 || note.nota_oculta === 1

        // Si es nota oculta y el usuario es cliente regular, no mostrar
        if (isHiddenNote && !userRoles.isAgent && !userRoles.isDeveloper && !userRoles.isAdmin) {
            return null // No mostrar esta nota
        }

        // Determinar si es una nota de tipo escalado
        const isEscalationType = note.snc_tipo_razon_nota_id === 3 || note.tipo_razon_nota_id === 3

        // Obtener el estado del caso
        const statusId = note.snc_estado_caso_id || note.estado_caso?.id || ''

        // Obtener la acción del desarrollador
        const accionDesarrollador = note.snc_accion_desarrollador

        // Configuración por defecto
        let noteTypeLabel = 'Comentario'
        let noteSeverity = 'info'
        let additionalClass = ''

        // Prioridad 1: Acción del desarrollador
        if (accionDesarrollador) {
            switch (accionDesarrollador) {
            case 'escalado':
                noteTypeLabel = 'Escalado a Desarrollo'
                noteSeverity = 'warning'
                additionalClass = stylesDetail.escalationNote
                break
            case 'solucion':
                noteTypeLabel = 'Solución Desarrollador'
                noteSeverity = 'success'
                additionalClass = stylesDetail.resolvedNote
                break
            case 'devuelto':
                noteTypeLabel = 'Devuelto por Desarrollo'
                noteSeverity = 'help'
                additionalClass = stylesDetail.holdNote
                break
            default:
                break
            }
        }
        // Prioridad 2: Tipo de nota (escalado)
        else if (isEscalationType) {
            noteTypeLabel = 'Escalado'
            noteSeverity = 'warning'
            additionalClass = stylesDetail.escalationNote
        }
        // Prioridad 3: Estado del caso
        else {
            switch (statusId) {
            case '1': // Abierto
                additionalClass = stylesDetail.openNote
                noteTypeLabel = 'Abierto'
                noteSeverity = 'info'
                break
            case '2': // En proceso
                additionalClass = stylesDetail.progressNote
                noteTypeLabel = 'En proceso'
                noteSeverity = 'warning'
                break
            case '3': // Escalado - El estado tiene prioridad sobre el tipo
                additionalClass = stylesDetail.escalatedStateNote
                noteTypeLabel = 'Escalado'
                noteSeverity = 'danger'
                break
            case '4': // Pendiente usuario
                additionalClass = stylesDetail.holdNote
                noteTypeLabel = 'Pendiente usuario'
                noteSeverity = 'warning'
                break
            case '5': // Anulado
                additionalClass = stylesDetail.canceledNote
                noteTypeLabel = 'Anulado'
                noteSeverity = 'danger'
                break
            case '6': // Solucionado
                additionalClass = stylesDetail.resolvedNote
                noteTypeLabel = 'Solucionado'
                noteSeverity = 'success'
                break
            default:
                // Si no hay estado específico, mantener la configuración por defecto
                additionalClass = stylesDetail.commentNote
                break
            }
        }

        // Clase final para la nota (incluye indicador visual para notas internas)
        const noteClass = `${stylesDetail.noteItem} ${additionalClass} ${isHiddenNote ? stylesDetail.hiddenNote : ''}`

        return (
            <div className={noteClass}>
                <div className={stylesDetail.noteHeader}>
                    <Tag
                        severity={noteSeverity}
                        value={noteTypeLabel}
                    />

                    <div className={stylesDetail.userInfo}>
                        <PersonIcon fontSize='small' />
                        <span className={stylesDetail.username}>{note.usuario?.us_nombre} {note.usuario?.us_apellido}</span>
                    </div>

                    <div className={stylesDetail.noteMeta}>
                        <CalendarMonthRoundedIcon
                            className={stylesDetail.colorIcons}
                            fontSize='small'
                        />
                        <span className={stylesDetail.noteDate}>
                            {new Date(note.snc_fecha).toLocaleString()}
                        </span>
                    </div>

                    <div className={stylesDetail.userInfo}>
                        <FeedRoundedIcon
                            className={stylesDetail.colorIcons}
                            fontSize='small'
                        />
                        <span className={stylesDetail.username}>
                            Nuevo estado: {note.estado_caso?.sec_nombre || getStatusName(statusId)}
                        </span>
                    </div>
                </div>

                <div className={stylesDetail.noteContent}>
                    {/* Indicador para notas internas (solo visible para staff) */}
                    {isHiddenNote && (userRoles.isAgent || userRoles.isDeveloper || userRoles.isAdmin) && (
                        <div className={stylesDetail.internalNoteIndicator}>
                            <i className="pi pi-eye-slash mr-1"></i>
                            <span>Nota interna (no visible para el usuario)</span>
                        </div>
                    )}

                    {/* Indicador para acciones de desarrollador */}
                    {accionDesarrollador && (
                        <div className={stylesDetail.developerActionIndicator}>
                            {accionDesarrollador === 'escalado' && (
                                <>
                                    <ArrowUpwardIcon className={stylesDetail.colorIcons} fontSize='small' />
                                    <span>Caso Escalado a Desarrollo</span>
                                </>
                            )}
                            {accionDesarrollador === 'solucion' && (
                                <>
                                    <CheckCircleIcon className={stylesDetail.colorIcons} fontSize='small' />
                                    <span>Solución Proporcionada</span>
                                </>
                            )}
                            {accionDesarrollador === 'devuelto' && (
                                <>
                                    <ReplyIcon className={stylesDetail.colorIcons} fontSize='small' />
                                    <span>Caso Devuelto por Desarrollo</span>
                                </>
                            )}
                        </div>
                    )}

                    {/* Indicador especial para escalados (compatibilidad con sistema anterior) */}
                    {!accionDesarrollador && (isEscalationType || statusId === '3') && (
                        <div className={stylesDetail.escalationIndicator}>
                            <ArrowUpwardIcon className={stylesDetail.colorIcons} fontSize='small' />
                            <span>Caso Escalado</span>
                        </div>
                    )}

                    {/* Contenido de la nota */}
                    <div className={stylesDetail.noteMessage} dangerouslySetInnerHTML={{ __html: note.snc_descripcion }} />
                </div>
            </div>
        )
    }

    // Configuración del editor de texto enriquecido
    const editorHeader = (
        <div className={stylesDetail.editorToolbar}>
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

    // Plantillas predefinidas para el editor
    const renderEditorTemplates = () => {
        return (
            <div className={stylesDetail.editorTemplates}>
                <h4>Plantillas rápidas</h4>
                <div className={stylesDetail.templateButtons}>
                    {/* Plantillas básicas para todos los roles */}
                    <Button
                        label='Confirmación'
                        icon='pi pi-check'
                        color='var(--text-color-secondary)'
                        className={`p-button-text p-button-sm ${stylesDetail.templateButtom}`}
                        onClick={() => {
                            setSelectedStatus('4')
                            setmailSms ('')
                            setNewNote('<p>Cordial saludo,</p><p>Confirmamos que hemos recibido su caso y estamos trabajando en ello. Le informaremos pronto sobre los avances.</p><p>Saludos cordiales,</p>')
                        }}
                    />

                    {/* Plantillas solo para agentes o admin */}
                    {(userRoles.isAgent || userRoles.isAdmin) && (
                        <>
                            {(caseDetails?.sc_soporte_tipo_funcionalidad_id != 2 &&
                            <Button
                                label='Solicitud info'
                                icon='pi pi-question'
                                className={`p-button-text p-button-sm ${stylesDetail.templateButtom}`}
                                onClick={() => {
                                    setSelectedStatus('4')
                                    setmailSms ('')
                                    setNewNote(`<p>Cordial saludo,</p><p>Estimado(a) ${caseDetails.usuario?.us_nombre || caseDetails.usuario_anonimo?.sua_nombres},</p><p>Para avanzar con su solicitud #${casoUrl.casoId}, necesitamos que nos proporcione la siguiente información adicional:</p><ul><li>Detalle específico del caso</li><li>Información complementaria necesaria</li></ul><p>Una vez recibamos esta información, procederemos inmediatamente con la atención de su caso.</p><p>Agradecemos su colaboración.</p><p>Atentamente,</p><p>Equipo de Soporte</p>`)
                                }}
                            />
                            )}
                            {(caseDetails?.sc_soporte_tipo_funcionalidad_id != 2 &&
                            <Button
                                label='Caso resuelto'
                                icon='pi pi-check-circle'
                                className={`p-button-text p-button-sm ${stylesDetail.templateButtom}`}
                                onClick={() => {
                                    setSelectedStatus('6')
                                    setmailSms ('')
                                    setNewNote(`<p>Cordial saludo,</p><p>Estimado(a) ${caseDetails.usuario?.us_nombre || caseDetails.usuario_anonimo?.sua_nombres} ${caseDetails.usuario?.us_apellido || caseDetails.usuario_anonimo?.sua_apellidos},</p><p>Tenemos el agrado de informarle que su caso #${casoUrl.casoId} ha sido resuelto exitosamente.</p><p>Detalles de la solución:</p><ul><li>Se completó [acción realizada]</li><li>Se verificó [elemento verificado]</li></ul><p>Esperamos que la solución implementada satisfaga completamente sus necesidades. Si necesita cualquier aclaración o tiene alguna consulta adicional, no dude en comunicarse con nosotros.</p><p>Atentamente,</p><p>Equipo de Soporte</p>`)
                                }}
                            />
                            )}
                            {(caseDetails?.sc_soporte_tipo_funcionalidad_id === 2 &&
                            <Button
                                label='Usuario registrado'
                                icon='pi pi-user-plus'
                                className={`p-button-text p-button-sm ${stylesDetail.templateButtom}`}
                                onClick={() => {
                                    setSelectedStatus('6')
                                    setNewNote(`<p>Cordial saludo,</p><p>Estimado(a) ${caseDetails.usuario?.us_nombre || caseDetails.usuario_anonimo?.sua_nombres},</p><p>Nos complace informarle que su registro ha sido completado exitosamente en nuestro sistema.</p><p>Detalles importantes:</p><ul><li>Sus credenciales de acceso han sido enviadas a su correo electrónico registrado</li><li>Por seguridad, le recomendamos cambiar su contraseña temporal al iniciar sesión por primera vez</li></ul><p>Si presenta alguna dificultad para acceder al sistema o tiene alguna consulta, no dude en contactarnos nuevamente.</p><p>Le damos la bienvenida a nuestra plataforma.</p><p>Atentamente,</p><p>Equipo de Soporte</p>`)
                                    setmailSms (`<p>Cordial saludo estimado(a) ${caseDetails.usuario?.us_nombre || caseDetails.usuario_anonimo?.sua_nombres}</p><p>Le informamos que se ha creado su usuario para acceder al Sistema de Vigilancia de Programas (SVP) del SENA. A continuación, encontrará sus credenciales de acceso:</p><p>Usuario Subdirector Centro: xxxx</p><p>Contraseña Temporal: xxxxx</p><p>Usuario Director Regional: xxxxxxxx</p><p>Contraseña Temporal: xxxxxxx</p><p>Dirección del Sistema: <a href="https://svp.sena.edu.co/">https://svp.sena.edu.co/</a></p><p>¡Importante!: por motivos de seguridad, le solicitamos que cambie su contraseña la primera vez que inicie sesión. Su cuenta está asociada al correo electrónico xxxxxx@sena.edu.co, donde recibirá notificaciones y actualizaciones importantes.</p><p>El SVP es una herramienta integral diseñada para el monitoreo, seguimiento y evaluación de la ejecución de los programas de formación.</p><p>Atentamente.</p>`)
                                    setIsNotaOculta(false)
                                }}
                            />
                            )}
                            {(caseDetails?.sc_soporte_tipo_funcionalidad_id === 1 &&
                            <Button
                                label='Usuario actualizado'
                                icon='pi pi-user-plus'
                                className={`p-button-text p-button-sm ${stylesDetail.templateButtom}`}
                                onClick={() => {
                                    setSelectedStatus('6')
                                    setNewNote(`<p>Cordial saludo,</p><p>Estimado(a) ${caseDetails.usuario?.us_nombre || caseDetails.usuario_anonimo?.sua_nombres},</p><p>Nos complace informarle que sus credenciales han sido actualizadas exitosamente en nuestro sistema.</p><p>Detalles importantes:</p><ul><li>Sus credenciales de acceso han sido enviadas a su correo electrónico registrado</li><li>Por seguridad, le recomendamos cambiar su contraseña temporal al iniciar sesión por primera vez</li></ul><p>Si presenta alguna dificultad para acceder al sistema o tiene alguna consulta, no dude en contactarnos nuevamente.</p><p>Le damos la bienvenida a nuestra plataforma.</p><p>Atentamente,</p><p>Equipo de Soporte</p>`)
                                    setmailSms (`<p>Cordial saludo estimado(a) ${caseDetails.usuario?.us_nombre || caseDetails.usuario_anonimo?.sua_nombres}</p><p>Le informamos que se ha actualizado su usuario para acceder al Sistema de Vigilancia de Programas (SVP) del SENA. A continuación, encontrará sus credenciales de acceso:</p><p>Usuario Subdirector Centro: xxxx</p><p>Contraseña Temporal: xxxxx</p><p>Usuario Director Regional: xxxxxxxx</p><p>Contraseña Temporal: xxxxxxx</p><p>Dirección del Sistema: <a href="https://svp.sena.edu.co/">https://svp.sena.edu.co/</a></p><p>¡Importante!: por motivos de seguridad, le solicitamos que cambie su contraseña la primera vez que inicie sesión. Su cuenta está asociada al correo electrónico xxxxxx@sena.edu.co, donde recibirá notificaciones y actualizaciones importantes.</p><p>El SVP es una herramienta integral diseñada para el monitoreo, seguimiento y evaluación de la ejecución de los programas de formación.</p><p>Atentamente.</p>`)
                                    setIsNotaOculta(false)
                                }}
                            />  
                            )}
                            {(userRoles.isAgent || userRoles.isAdmin) && (caseDetails?.sc_tipo_incidencia == 'SOPORTE' ) && (
                                <Button
                                    label='Escalación'
                                    icon='pi pi-arrow-up'
                                    className={`p-button-text p-button-sm ${stylesDetail.templateButtom}`}
                                    onClick={() => {
                                        setSelectedStatus('3')
                                        setmailSms ('')
                                        setNewNote(`<p>El caso #${casoUrl.casoId} ha sido escalado al equipo de desarrollo para recibir atención especializada debido a la complejidad técnica requerida.</p><p>Detalles de la escalación:</p><ul><li>Se requiere intervención del área de desarrollo para resolver este caso</li><li>La escalación permitirá una solución más completa y especializada</li></ul><p>El equipo de desarrollo analizará el caso y procederá con la implementación de la solución correspondiente.</p>`)
                                        setAccionDesarrollador('escalado')
                                        setIsNotaOculta(false)
                                    }}
                                />
                            )}
                            {userRoles.isDeveloper && caseDetails.sc_escalado === 1 && (
                                <>
                                    <Button
                                        label='Enviar solución'
                                        icon='pi pi-check-square'
                                        className={`p-button-text p-button-sm ${stylesDetail.templateButtom}`}
                                        onClick={() => {
                                            setSelectedStatus('2')
                                            setmailSms ('')
                                            setNewNote(`<p>Se ha implementado la siguiente solución técnica para el caso #${casoUrl.casoId}:</p><ul><li>Problema identificado: [descripción del problema]</li><li>Solución aplicada: [detalles de la implementación]</li><li>Cambios realizados: [listado de modificaciones]</li><li>Verificación: [pruebas realizadas]</li></ul><p>La solución ha sido probada y validada en el entorno correspondiente. El caso puede ser verificado y cerrado por el agente de soporte.</p><p>Notas adicionales para el equipo de soporte: [observaciones relevantes]</p>`)
                                            setAccionDesarrollador('solucion')
                                            setIsNotaOculta(false)
                                        }}
                                    />
                                    <Button
                                        label='Devolver caso'
                                        icon='pi pi-reply'
                                        className={`p-button-text p-button-sm ${stylesDetail.templateButtom}`}
                                        onClick={() => {
                                            setSelectedStatus('2')
                                            setmailSms ('')
                                            setNewNote(`<p>El caso #${casoUrl.casoId} se devuelve al equipo de soporte por las siguientes razones:</p><ul><li>Análisis realizado: [resultado del análisis]</li><li>Motivo de devolución: [explicación detallada]</li><li>Recomendaciones: [sugerencias específicas]</li></ul><p>Acciones sugeridas para soporte:</p><ol><li>Verificar [elemento específico]</li><li>Solicitar al usuario [información faltante]</li><li>Considerar [alternativa propuesta]</li></ol><p>Esta devolución permitirá una atención más adecuada del caso desde el área de soporte.</p>`)
                                            setAccionDesarrollador('devuelto')
                                            setIsNotaOculta(false)
                                        }}
                                    />
                                </>
                            )}
                        </>
                    )}

                    {/* Plantillas solo para desarrolladores */}
                    {userRoles.isDeveloper && caseDetails.sc_escalado === 1 && (
                        <>
                            <Button
                                label='Enviar solución'
                                icon='pi pi-check-square'
                                className={`p-button-text p-button-sm ${stylesDetail.templateButtom}`}
                                onClick={() => {
                                    setSelectedStatus(statusOptions.find(option => option.value === '2'))
                                    setNewNote('<p>Se ha implementado la siguiente solución:</p><ul><li>Descripción de la solución implementada</li><li>Pasos realizados</li></ul><p>El caso puede ser validado y cerrado por el agente de soporte.</p>')
                                    setAccionDesarrollador('solucion')
                                    setIsNotaOculta(false)
                                }}
                            />
                            <Button
                                label='Devolver caso'
                                icon='pi pi-reply'
                                className={`p-button-text p-button-sm ${stylesDetail.templateButtom}`}
                                onClick={() => {
                                    setSelectedStatus(statusOptions.find(option => option.value === '2'))
                                    setNewNote('<p>El caso se devuelve al soporte por las siguientes razones:</p><ul><li>Motivo de devolución</li><li>Recomendaciones</li></ul>')
                                    setAccionDesarrollador('devuelto')
                                    setIsNotaOculta(false)
                                }}
                            />
                        </>
                    )}
                </div>
            </div>
        )
    }

    // Encabezado personalizado para la tarjeta de detalles del caso
    const caseHeader = (
        <div className='flex align-items-center justify-content-between p-3 bg-primary text-white'>

        </div>
    )

    // Plantilla para el estado de carga
    if (!isAuthorized) {
        return (
            <div className='flex flex-column align-items-center justify-content-center' style={{ height: '70vh' }}>
                <ProgressSpinner style={{ width: '50px', height: '50px' }} />
                <p className='mt-3 text-lg'>Cargando información del caso...</p>
            </div>
        )
    }

    return (
        <div className={stylesDetail.supportCaseDetails}>
            <Toast ref={toast} />

            {/* Sección de Detalles del Caso */}
            <Card className='mb-4 shadow-4'>
                {caseHeader}

                <div className='grid p-fluid'>
                    <div className='col-12 md:col-6'>
                        <Panel
                            header={
                                <div className='flex align-items-center gap-2'>
                                    <span>Información del Caso </span>
                                </div>
                            }
                            toggleable
                            className='h-full'>
                            
                            {/* Título del caso */}
                            <div className='mb-3'>
                                <div className='flex align-items-center gap-2'>
                                    <span className='text-xl font-bold'>Caso #{casoUrl.casoId}</span>
                                </div>
                            </div>
                            
                            {/* Descripción a ancho completo */}
                            <div className={stylesDetail.infoFieldsContainer}>
                                
                                <div className={stylesDetail.infoField}>
                                    <div className={stylesDetail.titleItem}>
                                        <DescriptionIcon fontSize='small' />
                                        Descripción:
                                    </div>
                                    <div>{caseDetails.sc_descripcion}</div>
                                </div>
                                
                                
                            </div>
                            
                            
                            {/* Contenedor para elementos en horizontal */}
                            <div className={stylesDetail.infoFieldsContainer}>
                                <div className={stylesDetail.infoField}>
                                    <div className={stylesDetail.titleItem}>
                                        <AssignmentIcon fontSize='small' />
                                        Tipo de Caso:
                                    </div>
                                    <div>{caseDetails.tipo_caso?.stc_nombre}</div>
                                </div>

                                <div className={stylesDetail.infoField}>
                                    <div className={stylesDetail.titleItem}>
                                        <WorkIcon fontSize='small' />
                                        Tipo de Funcionalidad:
                                    </div>
                                    <div>{caseDetails.tipo_funcionalidad?.stf_nombre}</div>
                                </div>

                                <div className={stylesDetail.infoField}>
                                    <div className={stylesDetail.titleItem}>
                                        <InfoIcon fontSize='small' />
                                        Tipo de Incidencia:
                                    </div>
                                    <div>{caseDetails.sc_tipo_incidencia}</div>
                                </div>

                                <div className={stylesDetail.infoField}>
                                    <div className={stylesDetail.titleItem}>
                                        <CheckCircleIcon fontSize='small' />
                                        Estado del caso:
                                    </div>
                                    <div>
                                        <Tag 
                                            severity={getStatusSeverity(caseDetails.sc_estado_caso)}
                                            value={caseDetails.estado?.sec_nombre}
                                            icon={`pi ${getTemplateIcon(caseDetails.sc_estado_caso)}`}
                                            className={stylesDetail.customTag}
                                        />
                                    </div>
                                </div>
                                
                                {caseDetails.sc_escalado === 1 && (userRoles.isAgent || userRoles.isDeveloper || userRoles.isAdmin) && (
                                    <div className={stylesDetail.infoField}>
                                        <div className={stylesDetail.titleItem}>
                                            <ArrowUpwardIcon fontSize='small' />
                                            Estado actual:
                                        </div>
                                        <div>
                                            <Tag
                                                severity="warning"
                                                value="Escalado a desarrollo"
                                                className={stylesDetail.customTag}
                                            />
                                        </div>
                                    </div>
                                )}

                                {caseDetails.sc_escalado === 1 && caseDetails.desarrollador && (userRoles.isAgent || userRoles.isDeveloper || userRoles.isAdmin) && (
                                    <div className={stylesDetail.infoField}>
                                        <div className={stylesDetail.titleItem}>
                                            <PersonIcon fontSize='small' />
                                            Desarrollador asignado:
                                        </div>
                                        <div className='flex align-items-center gap-2'>
                                            <span>
                                                {caseDetails.desarrollador?.us_nombre || 'Pendiente'}
                                                {' '}
                                                {caseDetails.desarrollador?.us_apellido || ''}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </Panel>
                    </div>

                    <div className='col-12 md:col-6'>
                        <Panel
                            header={
                                <div className='flex align-items-center gap-2'>
                                    <EventIcon fontSize='small' color='--text-color-secondary)' />
                                    <span>Información de Seguimiento</span>
                                </div>
                            }
                            toggleable
                            className='h-full'>
                            <div className={stylesDetail.infoFieldsContainer}>
                                <div className={stylesDetail.infoField}>
                                    <div className={stylesDetail.titleItem}>
                                        <EventIcon fontSize='small' className={stylesDetail.fondoTemporal} />
                                        Fecha de Creación:
                                    </div>
                                    <div>{new Date(caseDetails.sc_fecha_soporte).toLocaleString()}</div>
                                </div>
                                
                                <div className={stylesDetail.infoField}>
                                    <div className={stylesDetail.titleItem}>
                                        <EventIcon fontSize='small' className={stylesDetail.fondoTemporal} />
                                        Fecha del problema o petición:
                                    </div>
                                    <div>{new Date(caseDetails.sc_fecha_problema).toLocaleString()}</div>
                                </div>

                                {caseDetails.sc_fecha_cierre && (
                                    <div className={stylesDetail.infoField}>
                                        <div className={stylesDetail.titleItem}>
                                            <EventIcon fontSize='small' className={stylesDetail.fondoTemporal} />
                                            Fecha de Cierre:
                                        </div>
                                        <div>{new Date(caseDetails.sc_fecha_cierre).toLocaleString()}</div>
                                    </div>
                                )}

                                <div className={stylesDetail.infoField}>
                                    <div className={stylesDetail.titleItem}>
                                        <PersonIcon fontSize='small' />
                                        Creado por:
                                    </div>
                                    <div className='flex align-items-center gap-2'>
                                        <span>
                                            {caseDetails.usuario?.us_nombre || caseDetails.usuario_anonimo?.sua_nombres}
                                            {' '}
                                            {caseDetails.usuario?.us_apellido || caseDetails.usuario_anonimo?.sua_apellidos}
                                        </span>
                                    </div>
                                </div>

                                <div className={stylesDetail.infoField}>
                                    <div className={stylesDetail.titleItem}>
                                        <PersonIcon fontSize='small' />
                                        Agente Asignado:
                                    </div>
                                    <div className='flex align-items-center gap-2'>
                                        <span>
                                            {caseDetails.agente?.us_nombre || 'Sin asignar'}
                                            {' '}
                                            {caseDetails.agente?.us_apellido || ''}
                                        </span>
                                    </div>
                                </div>

                                {caseDetails.sc_soporte_url && (
                                    <div className={stylesDetail.infoField}>
                                        <div className={stylesDetail.titleItem}>
                                            <LinkIcon fontSize='small' />
                                            Archivo de evidencia:
                                        </div>
                                        <div>
                                            <a
                                                href={`${apiUrl}${caseDetails.sc_soporte_url}`}
                                                target='_blank'
                                                rel='noopener noreferrer'
                                                className='p-button p-button-text p-button-sm'>
                                                Ver archivo &nbsp; <i className='pi pi-external-link mr-2'> </i>
                                            </a>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </Panel>
                    </div>

                    {caseDetails.sc_soporte_tipo_funcionalidad_id === 2 && (
                        <div className='col-12'>
                            <Panel
                                header={
                                    <div className='flex align-items-center gap-2'>
                                        <AssignmentIcon fontSize='small' />
                                        <span>Información del usuario anónimo</span>
                                    </div>
                                }
                                toggleable
                                className='mt-3'>
                                <div className={stylesDetail.infoFieldsContainer}>
                                    <div className={stylesDetail.infoField}>
                                        <div className={stylesDetail.titleItem}>
                                            <AssignmentIcon fontSize='small' />
                                            Tipo de identificación:
                                        </div>
                                        <div>{caseDetails.usuario_anonimo.tipo_identificacion?.tipo_doc_nombre}</div>
                                    </div>

                                    <div className={stylesDetail.infoField}>
                                        <div className={stylesDetail.titleItem}>
                                            <BadgeIcon fontSize='small' />
                                            Número de identificación:
                                        </div>
                                        <div>{caseDetails.usuario_anonimo?.sua_identificacion}</div>
                                    </div>

                                    <div className={stylesDetail.infoField}>
                                        <div className={stylesDetail.titleItem}>
                                            <PersonIcon fontSize='small' />
                                            Nombres:
                                        </div>
                                        <div>{caseDetails.usuario_anonimo?.sua_nombres}</div>
                                    </div>

                                    <div className={stylesDetail.infoField}>
                                        <div className={stylesDetail.titleItem}>
                                            <PersonIcon fontSize='small' />
                                            Apellidos:
                                        </div>
                                        <div>{caseDetails.usuario_anonimo?.sua_apellidos}</div>
                                    </div>
                                    {(caseDetails.usuario_anonimo?.sua_telefono && 
                                    caseDetails.usuario_anonimo.sua_telefono !== 'undefined' && 
                                    caseDetails.usuario_anonimo.sua_telefono.trim() !== '') && (
                                        <div className={stylesDetail.infoField}>
                                            <div className={stylesDetail.titleItem}>
                                                <PhoneIcon fontSize='small' />
                                                Teléfono:
                                            </div>
                                            <div>{caseDetails.usuario_anonimo.sua_telefono}</div>
                                        </div>
                                    )}
                                    {(caseDetails.usuario_anonimo?.sua_email && 
                                    caseDetails.usuario_anonimo?.sua_email !== 'undefined' && 
                                    caseDetails.usuario_anonimo?.sua_email.trim() !== '') && (
                                        <div className={stylesDetail.infoField}>
                                            <div className={stylesDetail.titleItem}>
                                                <EmailIcon fontSize='small' />
                                                Correo electrónico:
                                            </div>
                                            <div>{caseDetails.usuario_anonimo?.sua_email}</div>
                                        </div>
                                    )}
                                    
                                    <div className={stylesDetail.infoField}>
                                        <div className={stylesDetail.titleItem}>
                                            <EmailIcon fontSize='small' />
                                            Correo institucional:
                                        </div>
                                        <div>{caseDetails.usuario_anonimo?.sua_correo_corporativo}</div>
                                    </div>
                                    
                                    <div className={stylesDetail.infoField}>
                                        <div className={stylesDetail.titleItem}>
                                            <PersonAddIcon fontSize='small' />
                                            Tipo de vinculación:
                                        </div>
                                        <div>{caseDetails.usuario_anonimo?.sua_tipo_vinculacion}</div>
                                    </div>
                                    <div className={stylesDetail.infoField}>
                                        <div className={stylesDetail.titleItem}>
                                            <MapIcon fontSize='small' />
                                            Rol institucional:
                                        </div>
                                        <div>{caseDetails.usuario_anonimo.rol_institucional?.rolin_nombre}</div>
                                    </div>
                                    
                                    <div className={stylesDetail.infoField}>
                                        <div className={stylesDetail.titleItem}>
                                            <MapIcon fontSize='small' />
                                            Regional:
                                        </div>
                                        <div>{caseDetails.usuario_anonimo.centro.regionales?.reg_nombre}</div>
                                    </div>
                                    
                                    <div className={stylesDetail.infoField}>
                                        <div className={stylesDetail.titleItem}>
                                            <LocationOnIcon fontSize='small' />
                                            Centro:
                                        </div>
                                        <div>{caseDetails.usuario_anonimo?.sua_centro_id}-{caseDetails.usuario_anonimo.centro?.cent_nombre}</div>
                                    </div>
                                </div>
                            </Panel>
                        </div>
                    )}
                </div>
            </Card>

            {/* Sección de Historial y Comentarios */}
            <Card className='shadow-4'>
                <TabView activeIndex={activeTab} onTabChange={(e) => {
                    // Si el caso está cerrado y el usuario intenta ir a la pestaña de agregar comentario
                    if (isCaseClosed() && e.index === 1) {
                        showToast('warn', 'Caso cerrado', 'Este caso está cerrado definitivamente y no permite agregar más comentarios.')
                        return
                    }
                    setActiveTab(e.index)
                }}>
                    <TabPanel
                        header={
                            <div className="flex align-items-center">
                                <i className="pi pi-history mr-2"></i>
                                <span> Historial  </span>
                                <Badge   value={notes.filter(note => {
                                    // Para usuarios normales, solo contar notas visibles
                                    if (!userRoles.isAgent && !userRoles.isDeveloper && !userRoles.isAdmin) {
                                        return note.snc_nota_oculta !== 1 && note.nota_oculta !== 1
                                    }
                                    // Para staff, contar todas las notas
                                    return true
                                }).length} severity="info" className={`ml-2 ${stylesDetail.customBadge}`}></Badge>
                            </div>
                        }
                    >
                        {notes.length > 0 ? (
                            <Timeline
                                value={notes.filter(note => {
                                    // Para usuarios normales, solo mostrar notas visibles
                                    if (!userRoles.isAgent && !userRoles.isDeveloper && !userRoles.isAdmin) {
                                        return note.snc_nota_oculta !== 1 && note.nota_oculta !== 1
                                    }
                                    // Para staff, mostrar todas las notas
                                    return true
                                })}
                                align="left"
                                className={stylesDetail.customizedTimeline}
                                marker={item => getNoteTimelineIcon(item)}
                                content={noteTemplate}
                            />
                        ) : (
                            <div className={stylesDetail.emptyNotes}>
                                <i className='pi pi-comments text-6xl mb-3'></i>
                                <h3>Sin notas</h3>
                                <p>Este caso aún no tiene notas o comentarios.</p>
                            </div>
                        )}
                    </TabPanel>

                    <TabPanel 
                        disabled={isCaseClosed()}
                        header={
                            <div className="flex align-items-center">
                                <i className="pi pi-plus-circle mr-2"></i>
                                <span> Agregar comentario</span>      
                            </div>

                        }
                    >
                        <div className='p-fluid'>
                            <div className='grid'>
                                <div className='col-12'>
                                    <h3 className='text-xl font-medium mb-3'>Nuevo comentario</h3>

                                    {/* Editor de texto enriquecido */}
                                    {renderEditorTemplates()}

                                    <div className={stylesDetail.editorContainer}>
                                        <Editor
                                            ref={editorRef}
                                            value={newNote}
                                            onTextChange={(e) => setNewNote(e.htmlValue)}
                                            style={{ height: '200px' }}
                                            headerTemplate={editorHeader}
                                            placeholder='Escriba aquí su comentario o actualización del caso...'
                                        />
                                    </div>
                                    {((caseDetails?.sc_soporte_tipo_funcionalidad_id === 2 || caseDetails?.sc_soporte_tipo_funcionalidad_id === 1) &&
                                    (selectedStatus?.value === '6' || (typeof selectedStatus === 'string' && selectedStatus === '6'))) && (
                                        <div className={stylesDetail.editorContainer}>
                                            <Editor
                                                ref={editorRef}
                                                value={mailSms}
                                                onTextChange={(e) => setmailSms(e.htmlValue)}
                                                style={{ height: '200px' }}
                                                headerTemplate={editorHeader}
                                                placeholder='Este mensaje será enviado al correo del usuario anónimo...'
                                            />
                                        </div>
                                    )}
                                </div>

                                <div className='col-12 md:col-6'>
                                    <label htmlFor='status-dropdown' className='block text-lg font-medium mb-2'>
                                        Actualizar estado del caso
                                    </label>
                                    <Dropdown
                                        id='status-dropdown'
                                        value={selectedStatus}
                                        options={statusOptions}
                                        onChange={handleStatusChange}
                                        optionLabel='label'
                                        optionValue='value' // Asegúrate de que esto esté definido
                                        placeholder='Seleccione un estado'
                                        className={`mb-3 ${stylesDetail.dropdownStatus}`}
                                    />

                                </div>

                                <div className='col-12 md:col-6 flex align-items-center'>
                                    {/* Solo mostrar la opción de nota oculta para agentes, desarrolladores y administradores */}
                                    {(userRoles.isAgent || userRoles.isDeveloper || userRoles.isAdmin) && (
                                        <div className='p-field-checkbox mt-4'>
                                            <Checkbox
                                                inputId='nota-oculta'
                                                checked={isNotaOculta}
                                                onChange={(e) => setIsNotaOculta(e.checked)}
                                            />
                                            <label htmlFor='nota-oculta' className='ml-2'>
                                                Nota interna (no visible para el usuario)
                                            </label>
                                        </div>
                                    )}
                                </div>

                                <div className='col-12 flex flex-wrap justify-content-end gap-2 mt-3'>
                                    <Button
                                        label='Cancelar'
                                        icon='pi pi-times'
                                        className={`${stylesDetail.buttomSecundario} ${stylesDetail.buttomFormat} p-button-responsive`}
                                        onClick={() => {
                                            setNewNote('')
                                            setActiveTab(0) // Volver a la pestaña de historial
                                        }}
                                    />
                                    <Button
                                        label='Guardar'
                                        icon='pi pi-check'
                                        className={`${stylesDetail.buttomFormat} p-button-responsive`}
                                        loading={isSubmitting}
                                        onClick={confirmStatusChange}
                                    />
                                </div>
                            </div>
                        </div>
                    </TabPanel>
                </TabView>
            </Card>
            {isCaseClosed() && (
                <div className="p-message p-message-warning p-mb-3" style={{marginBottom: '1rem'}}>
                    <div className="p-message-wrapper">
                        <span className="p-message-text">
                            <strong>Caso cerrado</strong>: Este caso ha sido cerrado definitivamente y no permite agregar más comentarios.
                        </span>
                    </div>
                </div>
            )}  
        </div>
    )
}

ContentPageDetalle.propTypes = {
    casoUrl: PropTypes.shape({
        casoId: PropTypes.string.isRequired
    }).isRequired,
    infoPage: PropTypes.shape({
        title: PropTypes.string,
        route: PropTypes.string
    })
}

export default ContentPageDetalle