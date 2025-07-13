/* eslint-disable indent */
'use client'

import { useEffect, useState, useContext, useRef } from 'react'
import PropTypes from 'prop-types'
import AppContext from '@/context/appContext'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import ConsumerAPIFormData from '@/components/shared/consumerAPI/consumerAPIFormData.jsx'
import SaveRoute from '@/components/protectedRoute/saveRoute'
import styles from './detalleIncidencia.module.css'
import { useRouter } from 'next/navigation'
import { FileUpload } from 'primereact/fileupload'
import { Button } from 'primereact/button'
import {
    Fingerprint as FingerprintIcon,
    Event as EventIcon,
    Flag as FlagIcon,
    Person as PersonIcon,
    ControlCamera as ControlCameraIcon,
    Gamepad as GamepadIcon,
    MergeType as MergeTypeIcon,
    Description as DescriptionIcon,
    AttachFile as AttachFileIcon,
    Link as LinkIcon,
    SupportAgent as SupportAgentIcon,
    AddCircle as AddCircleIcon,
    TextSnippet as TextSnippetIcon
} from '@mui/icons-material'
import Comment from '@mui/icons-material/Comment'
import Update from '@mui/icons-material/Update'
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import Notes from '@mui/icons-material/Notes'
import Chip from '@mui/material/Chip'
import Swal from 'sweetalert2'
import { Editor } from 'primereact/editor'
import {
    Tabs,
    Tab,
    Typography,
} from '@mui/material'


const ContentPageDetalle = ({ rowUrl }, {
    infoPage = {
        title: 'Detalle de Incidencia',
        route: '/reportador_incidencias'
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

    const router = useRouter()

    const { changeTitle, showNavbar, showLoader } = useContext(AppContext.Context)

    //* states
    const [caseInfo, setCaseInfo] = useState({})
    const [notas, setNotas] = useState([])
    const [editorContent, setEditorContent] = useState('')
    const editorRef = useRef(null)
    const [editorKey, setEditorKey] = useState(0)
    const [activeTab, setActiveTab] = useState(0)

    const handleChange = (event, newValue) => {
        setActiveTab(newValue)
    }

    const [userRoles] = useState({
        isAgent: true,
        isDeveloper: false,
        isAdmin: false
    })

    const handleClearEditor = () => {
        setEditorContent('')
        setEditorKey(prev => prev + 1)
    }

    //* effects
    useEffect(() => {
        const fetchData = async () => {
            showLoader(true)
            await loadCaseInfo()
            await loadNotas()
            showLoader(false)
        }

        window.innerWidth <= 1380 ? showNavbar(false) : showNavbar(true)
        changeTitle(infoPage.title)
        SaveRoute({
            routeInfo: `${infoPage.route}${rowUrl.rowCode}`,
            title: `${infoPage.title}${rowUrl.rowCode}`
        })

        fetchData()
    }, [])

    //* methods
    const loadCaseInfo = async () => {
        const { status, message, data } = await ConsumerAPI({
            url: `${process.env.NEXT_PUBLIC_API_URL}/reportador_incidencias/incidencias/${rowUrl.rowCode}`
        })

        if (status === 'error') {
            console.error(message)
            return false
        }

        setCaseInfo(data)
        changeTitle(`Detalle Incidencia: ${data.id}`)
    }

    const loadNotas = async () => {
        const { status, message, data } = await ConsumerAPI({
            url: `${process.env.NEXT_PUBLIC_API_URL}/reportador_incidencias/notas/${rowUrl.rowCode}`
        })

        if (status === 'error') {
            console.error(message)
            return false
        }

        console.log('Notas recibidas:', data)
        setNotas(data)
    }

    const handleCancel = () => {
        router.push('/reportador_semillas')
    }

    const handleAddNote = async () => {
        if (!editorContent || editorContent.trim() === '' || editorContent === '<p><br></p>') {
            Swal.fire({
                icon: 'warning',
                title: 'Campos incompletos',
                text: 'Debes escribir una nota.',
            })
            return
        }

        showLoader(true)
        const formDataBody = new FormData()
        formDataBody.append('note_supporting', additionalSupporting || null)
        formDataBody.append('caso_id', Number(rowUrl.rowCode))
        formDataBody.append('nota', editorContent)
        const { status, message } = await ConsumerAPIFormData({
            url: `${process.env.NEXT_PUBLIC_API_URL}/reportador_incidencias/add-note`,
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
        await loadNotas()
    }

    const getNoteIcon = (note) => {
        const tipo = note.tipo || 'comentario'

        switch (tipo) {
            case 'comentario':
                return <Comment fontSize="small" />
            case 'actualizacion':
                return <Update fontSize="small" />
            case 'escalamiento':
                return <ArrowUpwardIcon fontSize="small" />
            case 'resolucion':
                return <CheckCircleIcon fontSize="small" />
            default:
                return <Notes fontSize="small" />
        }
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
                <div className={styles.gridTop}>
                    <div className={styles.gridItem}>
                        <span className={styles.label}>
                            <FingerprintIcon fontSize="small" className={styles.icon} /> ID:
                        </span>
                        <span className={styles.value}>{caseInfo.id}</span>
                    </div>
                    <div className={styles.gridItem}>
                        <span className={styles.label}>
                            <EventIcon fontSize="small" className={styles.icon} /> Fecha:
                        </span>
                        <span className={styles.value}>{caseInfo.fecha}</span>
                    </div>
                    <div className={styles.gridItem}>
                        <span className={styles.label}>
                            <FlagIcon fontSize="small" className={styles.icon} /> Estado:
                        </span>
                        <span className={styles.value}>{caseInfo.estado}</span>
                    </div>
                    <div className={styles.gridItem}>
                        <span className={styles.label}>
                            <PersonIcon fontSize="small" className={styles.icon} /> Usuario:
                        </span>
                        <span className={styles.value}>{caseInfo.usuario}</span>
                    </div>
                    <div className={styles.gridItem}>
                        <span className={styles.label}>
                            <ControlCameraIcon fontSize="small" className={styles.icon} /> Centro:
                        </span>
                        <span className={styles.value}>{caseInfo.centro}</span>
                    </div>
                    <div className={styles.gridItem}>
                        <span className={styles.label}>
                            <GamepadIcon fontSize="small" className={styles.icon} /> Ambiente:
                        </span>
                        <span className={styles.value}>{caseInfo.ambiente}</span>
                    </div>
                    <div className={styles.gridItem}>
                        <span className={styles.label}>
                            <MergeTypeIcon fontSize="small" className={styles.icon} /> Tipo Caso:
                        </span>
                        <span className={styles.value}>{caseInfo.tipoCaso}</span>
                    </div>
                    <div className={styles.gridItem}>
                        <span className={styles.label}>Desde cuando el incidente:</span>
                        <span className={styles.value}>{caseInfo.fechaProblema}</span>
                    </div>
                </div>

                <div className={styles.sectionItem}>
                    <span className={styles.label}>
                        <AttachFileIcon fontSize="small" className={styles.icon} /> Fichas:
                    </span>
                    <span className={styles.value}>{caseInfo.fichas}</span>
                </div>

                <div className={styles.sectionItem}>
                    <span className={styles.label}>
                        <DescriptionIcon fontSize="small" className={styles.icon} /> Descripción del incidente:
                    </span>
                    <div dangerouslySetInnerHTML={{ __html: caseInfo.descripcion }}></div>
                </div>

                <div className={styles.sectionItem}>
                    <span className={styles.label}>
                        <LinkIcon fontSize="small" className={styles.icon} /> Link evidencia:
                    </span>
                    {caseInfo.link ? (
                        <a href={caseInfo.link} target="_blank" rel="noopener noreferrer">
                            {caseInfo.link}
                        </a>
                    ) : (
                        <span className={styles.value}>No disponible</span>
                    )}
                </div>

                <div className={styles.sectionItem}>
                    <span className={styles.label}>
                        <AttachFileIcon fontSize="small" className={styles.icon} /> Archivos evidencia:
                    </span>
                    {caseInfo.archivos && caseInfo.archivos.length > 0 ? (
                        caseInfo.archivos.map((archivo, index) => (
                            <div key={index}>
                                <a href={archivo.url} target="_blank" rel="noopener noreferrer">
                                    {archivo.nombre}
                                </a>
                            </div>
                        ))
                    ) : (
                        <span className={styles.value}>No hay archivos</span>
                    )}
                </div>

                <div className={styles.sectionItem}>
                    <span className={styles.label}>
                        <SupportAgentIcon fontSize="small" className={styles.icon} /> Agente Técnico LMS Asignado:
                    </span>
                    <span className={styles.value}>{caseInfo.agente}</span>
                </div>

                <section className={styles.sectionShadow}>
                    <div className={styles.sectionTitle}>
                        <h2> <TextSnippetIcon /> Notas del Caso</h2>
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
                                                            className={`${styles.timelineItem} ${note.isHidden ? styles.hiddenNote : ''}`}
                                                        >
                                                            <div className={styles.timelineMarker}>
                                                                {getNoteIcon(note)}
                                                            </div>
                                                            <div className={styles.timelineContent}>
                                                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                                    <strong>{note.usuario_nombre} {note.usuario_apellido}</strong>
                                                                    <small style={{ color: '#757575' }}>{note.fecha}</small>
                                                                </div>
                                                                {/* Comentario */}
                                                                <div
                                                                    dangerouslySetInnerHTML={{ __html: note.texto }}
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
            </section>
        </>
    )
}

ContentPageDetalle.propTypes = {
    rowUrl: PropTypes.object
}

export default ContentPageDetalle
