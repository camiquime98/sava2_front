'use client'

import { useContext, useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import PropTypes from 'prop-types'
import AppContext from '@/context/appContext'
import SaveRoute from '@/components/protectedRoute/saveRoute'
import styles from './stylesPage.module.css'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import ConsumerAPIFormData from '@/components/shared/consumerAPI/consumerAPIFormData.jsx'
import { useRouter } from 'next/navigation'
import Swal from 'sweetalert2'
import Divider from '@mui/material/Divider'

import {
    TextSnippet as TextSnippetIcon, 
    Event as EventIcon,
    AddCircle as AddCircleIcon,
} from '@mui/icons-material'

import { 
    Tabs, 
    Tab, 
    Chip
} from '@mui/material'

// Importar los componentes
import NotesTimeline from '@/components/shared/casesdetails/NotesTimeline'
import QuickTemplatesSelector from '@/components/shared/casesdetails/QuickTemplatesSelector'
import NoteEditor from '@/components/shared/casesdetails/NoteEditor'
import InfoCase from '@/components/shared/casesdetails/InfoCase'
import ChangeCaseTypeModal from '@/components/shared/casesdetails/ChangeCaseTypeModal'

const CaseDetailPage = ({
    infoPage = {
        title: 'Incidencias LMS | Caso Asignado',
        route: '/agente_incidencia',
        role: 'AGENTE INCIDENCIAS LMS'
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
    const [selectedState, setSelectedState] = useState(null)
    const [stateOptions, setStateOptions] = useState([])
    const [isInternalNote, setIsInternalNote] = useState(false)
    const [showChangeCaseModal, setShowChangeCaseModal] = useState(false)
    const [caseInfo, setCaseInfo] = useState({
        idCaso: caseId || null, 
        fecha: '',
        estado: '',
        usuario: '',
        centro: '',
        ambiente: '',
        tipoCaso: '',
        herramienta: '',
        tca_id: '',
        fechaProblema: '',
        fichas: '',
        descripcion: '',
        link: '',
        archivos: [],
        agente: ''
    })

    const [additionalSupporting, setAdditionalSupporting] = useState(null)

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
            changeTitle(`Incidencias LMS | Caso Asignado: ${caseId}`)
            showLoader(false)
        }

        initializePage()
    }, [caseId])

    //* methods
    const handleToggleSofiaPlus = () => {
        const esSofiaPlus = caseInfo.verificacionSofia === true
        const mensaje = esSofiaPlus 
            ? '¿Está seguro que desea desclasificar este caso como SOFIA Plus?'
            : '¿Está seguro que desea clasificar este caso como SOFIA Plus?'
        
        Swal.fire({
            title: 'Confirmar clasificación',
            text: mensaje,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#39A900',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Sí, cambiar',
            cancelButtonText: 'Cancelar'
        }).then(async (result) => {
            if (result.isConfirmed) {
                await ejecutarCambioSofiaPlus()
            }
        })
    }

    const ejecutarCambioSofiaPlus = async () => {
        showLoader(true)
        
        try {
            const estadoActual = caseInfo.verificacionSofia === true ? 0 : 1
            
            const { status, message } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/actualizar-sofia-plus`,
                method: 'POST',
                body: {
                    sop_id: caseInfo.idCaso,
                    estado_sofia: estadoActual
                }
            })

            if (status === 'success') {
                await loadCases()
                await loadNotesCases()
                const esAhoraSofiaPlus = estadoActual === 1
                Swal.fire({
                    icon: 'success',
                    title: 'Clasificación actualizada',
                    text: esAhoraSofiaPlus 
                        ? 'El caso ha sido clasificado como SOFIA Plus'
                        : 'El caso ha sido desclasificado como SOFIA Plus',
                    showConfirmButton: false,
                    timer: 2000,
                })
            } else {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: message || 'Error al actualizar la clasificación'
                })
            }
        } catch (error) {
            console.error('Error:', error)
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Error de conexión al actualizar'
            })
        } finally {
            showLoader(false)
        }
    }

    const loadStates = async () => {
        const { status, data } = await ConsumerAPI({
            url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/estado_casos`,
            method: 'GET'
        })
        if (status === 'success') {
            setStateOptions(data.map(({ code, name }) => ({ value: code, label: name })))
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
                url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/caseInfo/${caseId}`,
                method: 'GET',
            })

            const { data, status } = response

            if (status === 'success' && data) {
                setCaseInfo(prev => ({ 
                    ...prev, 
                    idCaso: caseId,
                    ...data
                }))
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
                url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/notas/${caseId}`,
                method: 'GET',
            })

            const { data, status } = response

            if (status === 'success' && Array.isArray(data)) {
                const notasTransformadas = data.map(nota => ({
                    id: nota.id,
                    usuario: `${nota.usuario_nombre} ${nota.usuario_apellido}`,
                    fecha: nota.fecha,
                    Notas: nota.texto,
                    isHidden: nota.oculta !== '',
                    anterior: nota.anterior,
                    nueva: nota.nueva,
                    tipo: nota.automatica ? 'automatica' : 'comentario',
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

    const handleChangeAgent = async () => {
        try {            
            router.push(`/agente_incidencia/cambiar_agente/${caseInfo.idCaso}`)
        } catch (error) {
            console.error('Error al cambiar agente:', error)

        }
    }

    const handleChangeCaseType = () => {
        console.log('Abriendo modal de cambio de tipo de caso')
        setShowChangeCaseModal(true)
    }

    const handleCaseTypeChangeSuccess = async () => {
        await Swal.fire({
            icon: 'success',
            title: 'Tipo de caso actualizado',
            text: 'El tipo de caso se ha actualizado correctamente',
            showConfirmButton: false,
            timer: 1500
        })

        await loadCases()
        await loadNotesCases()
    }

    const handleTemplateChange = ({ value, template }) => {
        setSelectedNoteCategory(value)
        setEditorContent(template)
    }

    const handleClearEditor = () => {
        setEditorContent('')      
        setSelectedNoteCategory(null)
        setIsInternalNote(false) 
        setSelectedState(null)
        setAdditionalSupporting(null)
    }

    const handleCancel = () => {
        router.push('/agente_incidencia')
    }

    const handleFileSelect = (file) => {
        setAdditionalSupporting(file)
    }

    const handleFileClear = () => {
        setAdditionalSupporting(null)
    }

    const handleAddNote = async (noteData) => {
        const { content, selectedState: noteSelectedState, isInternalNote: noteIsInternal, additionalSupporting: noteFile } = noteData
        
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
        if (noteFile) {
            formDataBody.append('note_supporting', noteFile)
        }
        formDataBody.append('caso_id', casoId)
        formDataBody.append('nota', content)
        if (noteSelectedState) {
            formDataBody.append('not_estado_nuevo', noteSelectedState)
        }
        if (noteIsInternal) {
            formDataBody.append('oculta', '1')
        }

        const { status, message } = await ConsumerAPIFormData({
            url: `${process.env.NEXT_PUBLIC_API_URL}/agente_incidencia/add-note`,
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

        setEditorContent('')
        setSelectedNoteCategory(null)
        setIsInternalNote(false)
        setSelectedState(null)
        setAdditionalSupporting(null)
        
        await loadNotesCases()
    }

    //* render
    return (
        <section>
            {/* Información del caso usando el componente */}
            <InfoCase
                caseInfo={caseInfo}
                onChangeAgent={handleChangeAgent}
                onChangeCaseType={handleChangeCaseType}
                onToggleSofiaPlus={handleToggleSofiaPlus}
                updatenotes={loadNotesCases}
            />
            
            <Divider sx={{ my: 3 }} /> 
            
            {/* Sección de Notas */}
            <section className={styles.sectionShadow}>
                <div className={styles.sectionTitle}>
                    <h2>
                        <TextSnippetIcon /> 
                        Notas del Caso
                    </h2>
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
                                    <div className={styles.tabLabelContainer}>
                                        <EventIcon fontSize='small' className={styles.iconoTab} />
                                        <span className={styles.tabTextSecondary}>Historial</span>
                                        <Chip 
                                            label={notas.length}
                                            size="small"
                                            className={styles.tabChip}
                                        />
                                    </div>
                                }
                                className={styles.customTab}
                            />
                            <Tab
                                disableRipple
                                className={`${styles.customTab} ${activeTab === 1 ? styles.selected : ''}`}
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
                                    <div className={styles.tabLabelContainer}>
                                        <AddCircleIcon fontSize='small' className={styles.iconoTab}/>
                                        <span className={styles.tabTextSecondary}>Agregar Comentarios</span>
                                    </div>
                                }                                    
                            />                                
                        </Tabs>

                        <div className={styles.notesContainer}>
                            {activeTab === 0 && (
                                <NotesTimeline
                                    notes={notas}
                                    userRoles={userRoles}
                                    apiBaseUrl={process.env.NEXT_PUBLIC_API_URL}
                                />
                            )}
                            {activeTab === 1 && 
                                <div>
                                    <div className={styles.sectionTitle}>
                                        <h3>Plantillas rápidas</h3>                                           
                                        
                                        <div className={styles.templateContainer}>
                                            <QuickTemplatesSelector
                                                value={selectedNoteCategory}
                                                onChange={handleTemplateChange}
                                            />
                                        </div>

                                        <NoteEditor
                                            content={editorContent}
                                            onContentChange={setEditorContent}
                                            onSubmit={handleAddNote}
                                            onClear={handleClearEditor}
                                            onCancel={handleCancel}
                                            stateOptions={stateOptions}
                                            selectedState={selectedState}
                                            onStateChange={setSelectedState}
                                            isInternalNote={isInternalNote}
                                            onInternalNoteChange={setIsInternalNote}
                                            additionalSupporting={additionalSupporting}
                                            onFileSelect={handleFileSelect}
                                            onFileClear={handleFileClear}
                                        />
                                    </div>
                                </div>
                            }
                        </div>
                    </section>
                </section>
            </section>

            {/* Modal para cambio de tipo de caso */}
            <ChangeCaseTypeModal
                isOpen={showChangeCaseModal}
                onClose={() => setShowChangeCaseModal(false)}
                caseInfo={caseInfo}
                onSuccess={handleCaseTypeChangeSuccess}
            />
        </section>
    )
}

CaseDetailPage.propTypes = {
    infoPage: PropTypes.object
}

export default CaseDetailPage