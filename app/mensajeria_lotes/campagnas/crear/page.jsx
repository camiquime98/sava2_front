'use client'

// React Next
import { useState, useEffect, useContext, useRef } from 'react'
import { useRouter } from 'next/navigation'
import AppContext from '@/context/appContext'
import PropTypes from 'prop-types'

// Prime React
// import { FilterMatchMode } from 'primereact/api'
import { addLocale, locale } from 'primereact/api'
import { Toast } from 'primereact/toast'

// Components App SENA
import SaveRoute from '@/components/protectedRoute/saveRoute'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import ConsumerAPIFormData from '@/components/shared/consumerAPI/consumerAPIFormData'
import CrearCampanaComponent from '@/components/shared/mensajeria/CrearCampanaComponent'
import InputForm from '@/components/shared/inputForm/inputForm'
import MainForm from '@/components/shared/mainForm/mainForm'

// Iconos
import AccountCircleIcon from '@mui/icons-material/AccountCircle'

// Sweet Alert
import Swal from 'sweetalert2'

// Styles
import styles from './campagnas.module.css'

// Calendario

addLocale('es', {
    firstDayOfWeek: 1,
    dayNames: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
    dayNamesShort: ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'],
    dayNamesMin: ['D', 'L', 'M', 'X', 'J', 'V', 'S'],
    monthNames: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
    monthNamesShort: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
    today: 'Hoy',
    clear: 'Limpiar',
    dateFormat: 'yy-mm-dd',
    weekHeader: 'Sm'
})

locale('es')

const CampanasPage = ({
    infoPage = {
        title: 'Crear Campagna',
        route: '/mensajeria_lotes/campagnas/crear',
        role: 'Mensajería Masiva'
    }
}) => {
    // Context
    const { changeTitle, showNavbar, showLoader, changeUserInfo, appState } = useContext(AppContext.Context)
    const { userInfo } = appState

    // Hook
    const router = useRouter()

    // Estados
    const [listTypeDocuments, ] = useState([])
    const [plantillas, ] = useState([])
    const [, setCampanasPendientes] = useState([])
    const [loading, setLoading] = useState(false)
    const [, setTotales] = useState({
        plantillas: 0,
        campanasPendientes: 0,
        enviosRealizados: 0
    })
    const [inputsValues, setInputsValues] = useState({
        tipoDocumento: '',
        numeroDocumento: 0,
        nombres: '',
        apellidos: '',
        numeroTelefono: '',
        correoElectronico: '',
        correoElectronicoCorporativo: '',
        skype: '',
        estado: '',
        origen: '',
        ultimaIntegracion: '',
        tipoVinculacion: '',
        profesion: '',
        fechaInicioContrato: '',
        fechaFinContrato: '',
        regional: '',
        centro: '',
        rolesUsuario: [],
        nombreUsuario: '',
        password: '',
        passwordConfirm: '',
        profilePicture: {},
        rolInstitucional: null
    })

    // const dt = useRef(null)
    const toast = useRef(null)
    // const onExportClick = () => {
    //     dt.current.exportCSV()
    // }

    // const formatDate = (date) => {
    //     if (!date) return null
    //     const dateObj = date instanceof Date ? date : new Date(date)
    //     if (isNaN(dateObj.getTime())) return null

    //     const year = dateObj.getFullYear()
    //     const month = String(dateObj.getMonth() + 1).padStart(2, '0')
    //     const day = String(dateObj.getDate()).padStart(2, '0')

    //     return `${year}-${month}-${day}`
    // }

    // const onGlobalFilterChange = (e) => {
    //     const value = e.target.value
    //     let _filters = { ...filters }
    //     _filters['global'].value = value

    //     setFilters(_filters)
    //     setGlobalFilterValue(value)

    // }
    
    //* onClick de filtrar
    // const onFilterClick = () => {

    //     // const start = fechaInicial ? formatDate(fechaInicial) : null
    //     // const end = fechaFinal ? formatDate(fechaFinal) : null

    // }

    // const handleClearFilters = () => {

    //     setFechaInicial(null)
    //     setFechaFinal(null)
    //     setGlobalFilterValue('')

    // }

    // Efectos
    useEffect(() => {
        const initPage = async () => {
            try {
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
                await ''
            } catch (error) {
                console.error('Error inicializando la página:', error)
            } finally {
                showLoader(false)
            }
        }

        initPage()
    }, [])

    // Métodos
    const showToast = (severity, summary, detail) => {
        if (toast.current) {
            toast.current.show({
                severity,
                summary,
                detail,
                life: 3000
            })
        }
    }

    const userCreated = () => {
        Swal.fire({
            title: 'Proceso exitoso',
            text: 'El usuario se ha creado correctamente',
            icon: 'success'
        }).then(() => {
            router.push('/gestor_usuarios')
        })
    }

    const userNotCreated = (message) => {
        Swal.fire({
            title: 'Upss...',
            text: message,
            icon: 'error'
        })
    }

    const validateForm = () => {
        const { tipoDocumento, numeroDocumento, rolInstitucional, rolesUsuario } = inputsValues

        if (tipoDocumento === '') {
            Swal.fire({
                text: 'Debe seleccionar un tipo de documento',
                title: 'Error en la validaciones',
                icon: 'warning'

            })
        }   
        if (!(numeroDocumento > 0)) {
            Swal.fire({
                text: 'El número de documento debe ser mayor a 0',
                title: 'Error en la validaciones',
                icon: 'warning'
            })

            return false
        }

        if ((rolesUsuario === null || rolesUsuario.length === 0) && (rolInstitucional == null || rolInstitucional === '')) {
            Swal.fire({
                text: 'Debe asignar al menos un rol de usuario o institucional al ususario',
                title: 'Error en la validaciones',
                icon: 'warning'
            })

            return false
        }

        if (inputsValues.password !== inputsValues.passwordConfirm) {
            Swal.fire({
                text: 'Las contraseñas deben ser iguales',
                title: 'Error en la validación',
                icon: 'warning'
            })

            return false
        }

        return true
    }

    const loadCampanasPendientes = async (pagina = 1) => {
        try {
            const { data, status, message } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/mensajeria_lotes/campanas_pendientes`,
                method: 'POST',
                body: { pagina, usuario_id: userInfo.id }
            })

            if (status === 'error') {
                showToast('error', 'Error', message)
                return
            }

            setCampanasPendientes(data.campanas || [])
            setTotales(prev => ({ ...prev, campanasPendientes: data.total || 0 }))
        } catch (error) {
            console.error('Error cargando campañas pendientes:', error)
        }
    }

    const handleCrearCampana = async (formData) => {
        setLoading(true)
        try {
            const { data, status, message } = await ConsumerAPIFormData({
                url: `${process.env.NEXT_PUBLIC_API_URL}/mensajeria_lotes/crear_campana`,
                method: 'POST',
                body: formData,
                isFormData: true
            })

            if (status === 'error') {
                showToast('error', 'Error', message)
                return { success: false, message }
            }

            showToast('success', 'Éxito', 'Campaña creada correctamente')
            await loadCampanasPendientes()
            return { success: true, data }
        } catch (error) {
            console.error('Error creando campaña:', error)
            showToast('error', 'Error', 'No se pudo crear la campaña')
            return { success: false, message: 'Error interno del servidor' }
        } finally {
            setLoading(false)
        }
    }

    return (
        <>
            <Toast ref={toast} />
            {/* Module Description */}
            
            <div className={styles.moduleDescription}>
                <h1 className={styles.moduleTitle}>Gestión de Campañas de envios masivos.</h1>
                <p className={styles.moduleInfo}>
                    Este módulo permite crear, editar y gestionar camapañas de correo electrónico de mensajería masiva.
                    Las campañas son fundamentales para mantener consistencia en las comunicaciones.
                </p>
            </div>

            <div className={styles.container}>
                <CrearCampanaComponent
                    onCrearCampana={handleCrearCampana}
                    plantillas={plantillas}
                    loading={loading}
                    showToast={showToast}
                    userInfo={userInfo}
                    stylesFile={styles}
                />
            </div>
            
        </>
        
    )
}

CampanasPage.propTypes = {
    infoPage: PropTypes.object
}

export default CampanasPage