/* eslint-disable indent */
'use client'

import { useEffect, useState, useContext, useRef } from 'react'
import { useParams } from 'next/navigation'
import PropTypes from 'prop-types'
import AppContext from '@/context/appContext'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import ConsumerAPIFormData from '@/components/shared/consumerAPI/consumerAPIFormData.jsx'
import SaveRoute from '@/components/protectedRoute/saveRoute'
import styles from './detalleSemilla.module.css'
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder'
import { FileUpload } from 'primereact/fileupload'
import { Button } from 'primereact/button'
import { useRouter } from 'next/navigation'
import Divider from '@mui/material/Divider'
import {
    Fingerprint as FingerprintIcon,
    TextSnippet as TextSnippetIcon,
    Event as EventIcon,
    Flag as FlagIcon,
    Person as PersonIcon,
    ControlCamera as ControlCameraIcon,
    Gamepad as GamepadIcon,
    MergeType as MergeTypeIcon,
    Description as DescriptionIcon,
    AddCircle as AddCircleIcon,
    Comment,
    VisibilityOff,
    Update,
    ArrowUpward as ArrowUpwardIcon,
    CheckCircle as CheckCircleIcon,
    Notes,
    SupportAgent as SupportAgentIcon
} from '@mui/icons-material'
import GavelIcon from '@mui/icons-material/Gavel'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import Swal from 'sweetalert2'
import { Editor } from 'primereact/editor'
import {
    Tabs,
    Tab,
    Typography,
    Chip
} from '@mui/material'

const ContentPageDetalle = ({ rowUrl }, {
    infoPage = {
        title: 'Reportador Semillas',
        route: '/reportador_semillas'
    }
}) => {
    const [additionalSupporting, setAdditionalSupporting] = useState(null)

    const handleAdditionalSupporting = () => {
        additionalSupportingRef.current.clear()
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

    const params = useParams()
    const caseId = params.case
    const router = useRouter()

    const { changeTitle, showNavbar, showLoader } = useContext(AppContext.Context)

    //* states
    const [activeTab, setActiveTab] = useState(0)
    const [editorKey, setEditorKey] = useState(0)
    const [editorContent, setEditorContent] = useState('')
    const editorRef = useRef(null)
    const [notas, setNotas] = useState([])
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

    //* effects
    useEffect(() => {
        if (!rowUrl?.id) return

        const fetchData = async () => {
            showLoader(true)
            await loadCaseInfo()
            await loadNotas()
            showLoader(false)
        }

        window.innerWidth <= 1380 ? showNavbar(false) : showNavbar(true)
        changeTitle(infoPage.title)
        SaveRoute({
            routeInfo: `${infoPage.route}${rowUrl.id}`,
            title: `${infoPage.title}${rowUrl.id}`
        })

        fetchData()
    }, [])

    //* methods
    const loadCaseInfo = async () => {
        const { status, message, data } = await ConsumerAPI({
            url: `${process.env.NEXT_PUBLIC_API_URL}/reportador_semillas/mis-semillas/ver/${rowUrl.id}`
        })

        console.log('Respuesta del backend:', { status, message, data })

        if (status === 'error' || !data || !data.idCaso) {
            console.warn('❌ La respuesta del backend no contiene un ID válido:', data)
            return false
        }

        setCaseInfo(data)
        changeTitle(`Detalle Semilla: ${data.idCaso}`)
    }

    const loadNotas = async () => {
        const { status, message, data } = await ConsumerAPI({
            url: `${process.env.NEXT_PUBLIC_API_URL}/reportador_semillas/notas/${rowUrl.id}`
        })

        if (status === 'error') {
            console.error(message)
            return false
        }

        const notasTransformadas = data.notas.map(nota => ({
            ...nota,
            isHidden: nota.acceso === 'PRIVADA' // importante para diferenciar visibilidad
        }))

        setNotas(notasTransformadas)
    }

    const handleClearEditor = () => {
        setEditorContent('')
        setEditorKey(prev => prev + 1)
    }

    const handleCancel = () => {
        router.push('/reportador_semillas')
    }

    const handleAddNote = async () => {
        if (!editorContent.trim()) {
            Swal.fire({
                icon: 'warning',
                title: 'Campos incompletos',
                text: 'Debes escribir una nota.',
            })
            return
        }

        showLoader(true)
        const formDataBody = new FormData()
        formDataBody.append('note_supporting', additionalSupporting)
        formDataBody.append('caso_id', Number(rowUrl.id))
        formDataBody.append('nota', editorContent)
        const { status, message } = await ConsumerAPIFormData({
            url: `${process.env.NEXT_PUBLIC_API_URL}/reportador_semillas/add-note`,
            method: 'POST',
            body: formDataBody,
            isFormData: true
        })

        showLoader(false)

        if (status === 'error') {
            console.error(message)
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
            timer: 1500
        })
        handleAdditionalSupporting()
        setEditorContent('')
        await loadNotas()
    }

    const handleChange = (event, newValue) => {
        setActiveTab(newValue)
    }

    // const [userRoles] = useState({
    //     isAgent: true,
    //     isDeveloper: false,
    //     isAdmin: false
    // })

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

    if (!caseInfo) {
        return <p style={{ padding: '1rem' }}>Cargando información del caso...</p>
    }

    // Configuración del editor de texto enriquecido
    const editorHeader = (
        <div className={styles.editorToolbar}>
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

    //* renders
    return (
        <>
            <section className={styles.sectionDetalle}>
                <div className={styles.sectionTitle}>
                    <h2> <InfoOutlinedIcon /> Detalles del Caso</h2>
                    <Divider sx={{ my: 3 }} />
                </div>
                <div className={styles.gridTop}>
                    <div className={styles.gridItem}>
                        <span className={styles.label}>
                            <FingerprintIcon fontSize="small" className={styles.icon} /> No. Caso:
                        </span>
                        <span className={styles.value}>{caseInfo.idCaso}</span>
                    </div>
                    <div className={styles.gridItem}>
                        <span className={styles.label}>
                            <GamepadIcon fontSize="small" className={styles.icon} /> Semilla URL:
                        </span>
                        <span className={styles.value}>{caseInfo.semillaUrl}</span>
                    </div>
                    <div className={styles.gridItem}>
                        <span className={styles.label}>
                            <FlagIcon fontSize="small" className={styles.icon} /> Área Tecnológica:
                        </span>
                        <span className={styles.value}>{caseInfo.areaTecnologica}</span>
                    </div>
                    <div className={styles.gridItem}>
                        <span className={styles.label}>
                            <MergeTypeIcon fontSize="small" className={styles.icon} /> Familia:
                        </span>
                        <span className={styles.value}>{caseInfo.familia}</span>
                    </div>
                    <div className={styles.gridItem}>
                        <span className={styles.label}>
                            <DescriptionIcon fontSize="small" className={styles.icon} /> Programa:
                        </span>
                        <span className={styles.value}>{caseInfo.programa}</span>
                    </div>
                    <div className={styles.gridItem}>
                        <span className={styles.label}>
                            <PersonIcon fontSize="small" className={styles.icon} /> Quien Escaló el Caso:
                        </span>
                        <span className={styles.value}>{caseInfo.escaladoPor}</span>
                    </div>
                    <div className={styles.gridItem}>
                        <span className={styles.label}>
                            <EventIcon fontSize="small" className={styles.icon} /> Fecha Registro:
                        </span>
                        <span className={styles.value}>{caseInfo.fecha}</span>
                    </div>
                    <div className={styles.gridItem}>
                        <span className={styles.label}>
                            <SupportAgentIcon fontSize="small" className={styles.icon} /> Situación Verificada:
                        </span>
                        <span className={styles.value}>
                            {caseInfo.verificacionAgente?.replace(/(<([^>]+)>)/gi, '')}
                        </span>
                    </div>
                    <div className={styles.gridItem}>
                        <span className={styles.label}>
                            <ControlCameraIcon fontSize="small" className={styles.icon} /> Equipo:
                        </span>
                        <span className={styles.value}>{caseInfo.equipo}</span>
                    </div>
                    <div className={styles.gridItem}>
                        <span className={styles.label}>
                            <FlagIcon fontSize="small" className={styles.icon} /> Estado:
                        </span>
                        <span className={styles.value}>{caseInfo.estado}</span>
                    </div>
                    <div className={styles.gridItem}>
                        <span className={styles.label}>
                            <SupportAgentIcon fontSize="small" className={styles.icon} /> Agente atendiendo el caso:
                        </span>
                        <span className={styles.value}>{caseInfo.agente}</span>
                    </div>
                </div>
                <div className={styles.sectionTitle}>
                    <h2> <GavelIcon /> Acciones del Caso</h2>
                    <Divider sx={{ my: 3 }} />
                </div>
                <section>
                    {/* Botones */}
                    <div className={styles.actionBtns}>
                        <Button
                            label="Enviar Email con Documentación"
                            outlined
                            className={styles.actionBtn}
                        />
                    </div>
                </section>
                <section className={styles.sectionShadow}>
                    <div className={styles.sectionTitle}>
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
                                            <EventIcon fontSize='small' className={styles.iconoTab} />
                                            <span className="tab-text-secondary">Historial</span>
                                            <Chip
                                                label={
                                                    notas && notas.length > 0
                                                        ? notas.filter(nota => !nota.isHidden).length
                                                        : 0
                                                }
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
                                            <AddCircleIcon fontSize='small' className={styles.iconoTab} />
                                            <span className="tab-text-secondary">Agregar Comentarios</span>
                                        </div>
                                    }
                                />
                            </Tabs>

                            <div style={{ marginTop: '1rem' }}>
                                {activeTab === 0 && (
                                    <div className={styles.historialContainer}>

                                        {/* Contenido del historial */}
                                        {notas.length > 0 ? (
                                            <div>
                                                {notas
                                                    .filter(note => note.acceso !== 'PRIVADA') // solo públicas
                                                    .map(note => (
                                                        <div key={note.id} className={`${styles.timelineItem}`}>
                                                            <div className={styles.timelineMarker}>
                                                                {getNoteIcon(note)}
                                                            </div>
                                                            <div className={styles.timelineContent}>
                                                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                                    <strong>{note.usuario}</strong>
                                                                    <small style={{ color: '#757575' }}>{note.fecha}</small>
                                                                </div>
                                                                <div>
                                                                    <BookmarkBorderIcon className={styles.iconNote} /><span>Estado: {caseInfo.estado || 'N/A'}</span>
                                                                </div>
                                                                {/* Comentario */}
                                                                <div
                                                                    dangerouslySetInnerHTML={{ __html: note.Notas }}
                                                                    style={{ marginTop: '0.5rem' }}
                                                                />

                                                                {/* Botones o links para evidencias */}
                                                                {note.evidencias && note.evidencias.length > 0 && (
                                                                    <div style={{ marginTop: '0.75rem' }}>
                                                                        <strong>Documentos soporte:</strong>
                                                                        <ul style={{ paddingLeft: '1rem', marginTop: '0.25rem' }}>
                                                                            {note.evidencias.map((archivo, index) => {
                                                                                if (!archivo || !archivo.url) return null

                                                                                const claseBoton = note.isHidden
                                                                                    ? styles.buttonOculta
                                                                                    : styles.buttonVisible

                                                                                return (
                                                                                    <li key={index} style={{ marginTop: '0.5rem' }}>
                                                                                        <Button
                                                                                            label="Ver documento"
                                                                                            className={`${styles.actionBtn} ${claseBoton}`}
                                                                                            size="small"
                                                                                            outlined
                                                                                            link
                                                                                            target="_blank"
                                                                                            rel="noopener noreferrer"
                                                                                            onClick={() => window.open(archivo.url, '_blank')}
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
                                            <div className={styles.emptyNotes}>
                                                <Comment sx={{ fontSize: 60, mb: 1, color: 'text.disabled' }} />
                                                <Typography variant="h6" color="textSecondary">Sin notas</Typography>
                                                <Typography variant="body2">Este caso aún no tiene notas o comentarios.</Typography>
                                            </div>
                                        )}
                                    </div>
                                )}
                                {activeTab === 1 &&
                                    <div>
                                        <div className={styles.sectionTitle}>
                                            <h3 >Nuevo comentario</h3>
                                            <div className={styles.editorContainer}>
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

                                            <div className={styles.rowContainer}>
                                                {/* Componente para subir archivos */}
                                                <div className={styles.uploadContainer}>
                                                    <FileUpload
                                                        mode='basic'
                                                        name='additional-supporting'
                                                        className={`${styles['file-upload']} p-fileupload-basic`}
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
                                                            className: styles.fileBtn
                                                        }}
                                                    />
                                                </div>

                                            </div>

                                            {/* Botones */}
                                            <div className={styles.actionBtns}>
                                                <Button
                                                    label="Radicar Nota"
                                                    outlined
                                                    className={styles.actionBtn}
                                                    onClick={handleAddNote}
                                                />

                                                <Button
                                                    label="Limpiar"
                                                    outlined
                                                    className={styles.actionBtn}
                                                    onClick={handleClearEditor}
                                                />

                                                <Button
                                                    label="Cancelar"
                                                    outlined
                                                    className={styles.actionBtn}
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
            </section >
        </>
    )
}

ContentPageDetalle.propTypes = {
    rowUrl: PropTypes.object
}

export default ContentPageDetalle
