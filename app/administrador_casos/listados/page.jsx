'use client'
import { useContext, useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import AppContext from '@/context/appContext'

/* components */
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import SaveRoute from '@/components/protectedRoute/saveRoute'
import { Dialog } from 'primereact/dialog'
import { Button } from 'primereact/button'
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'

// import { Button } from 'primereact/button'
import { useRouter } from 'next/navigation'
import { useSearchParams } from 'next/navigation'

/* icons */
import BackIcon from '@mui/icons-material/ArrowBack'
import ViewIcon from '@mui/icons-material/Visibility'

/* styles */
import styles from '../contentApp.module.css'

const ListCasesByState = ({
    infoPage = {
        title: 'Administrador Incidencias | Relación de Casos por Estado',
        route: '/administrador_casos/listados',
        role: 'ADMINISTRADOR REPORTE DE CASOS'
    }
}) => {
    // Resumen de Casos por Estado
    const [listCases, setListCases] = useState([])

    const { changeTitle, showNavbar, changeUserInfo, appState, showLoader } = useContext(AppContext.Context)
    const { userInfo } = appState

    const router = useRouter()
    const searchParams = useSearchParams()

    const idState = searchParams.get('idState')
    const start = new Date(searchParams.get('startDate'))
    const end = new Date(searchParams.get('endDate'))

    useEffect(() => {
        showLoader(true)
        window.innerWidth <= 1380 ? showNavbar(false) : showNavbar(true)
        changeTitle(infoPage.title)
        SaveRoute({
            routeInfo: infoPage.route,
            title: infoPage.title,
            role: infoPage.role
        })
        changeUserInfo({ ...userInfo, role: infoPage.role })
        
        loadCases()

    }, [])
    
    const loadCases = async () => {
        showLoader(true)
        const { data, status, message } = await ConsumerAPI({
            url: `${process.env.NEXT_PUBLIC_API_URL}/administrador_casos/getListCasesState`,
            method: 'POST',
            body: {
                startDate: start.toISOString().split('T')[0] + ' 00:00:00',
                endDate: end.toISOString().split('T')[0] + ' 23:59:59',
                idState: idState 
            }
        })
    
        if (status === 'error') {
            console.log(message)
            showLoader(false)
            return
        }
    
        setListCases(data)
        showLoader(false)
    }

    // Abrir el modal del caso
    const [selectedCaso, setSelectedCaso] = useState(null)
    const [isModalVisible, setIsModalVisible] = useState(false)

    const handleViewDetails = (casoId) => {
        const caso = listCases.find((item) => item.casoId === casoId)
        setSelectedCaso(caso)
        setIsModalVisible(true)
    }

    const renderActions = (casoId) => (
        <Button
            onClick={() => handleViewDetails(casoId)}
        >
            <ViewIcon />
        </Button>
    )

    const getEstadoStyle = (estado) => {
        switch (estado.toUpperCase()) {
        case 'NUEVO':
            return 'border-l-8 border-yellow-500 bg-yellow-100 text-yellow-800'
        case 'EN PROCESO':
        case 'CASO LARGA DURACIÓN':
            return 'border-l-8 border-blue-500 bg-blue-100 text-blue-800'
        case 'ESCALADO A GESTOR NACIONAL DE ACTUALIZACION DE SEMILLA':
        case 'ESCALADO A GESTOR DE REPOSITORIO':
        case 'ESCALADO A GESTOR PROCESO DE RECURSOS DIGITALES':
        case 'ESCALADO A SOPORTE TÉCNICO NIVEL 2':
        case 'ESCALADO A ADMINISTRADOR LMS':
        case 'ESCALADO A ECOSISTEMA':
            return 'border-l-8 border-orange-500 bg-orange-100 text-orange-800'
        case 'PENDIENTE DE USUARIO':
            return 'border-l-8 border-purple-500 bg-purple-100 text-purple-800'
        case 'EXPIRADO':
        case 'ANULADO':
            return 'border-l-8 border-gray-500 bg-gray-200 text-gray-800'
        case 'CERRADO':
        case 'SOLUCIONADO':
            return 'border-l-8 border-green-500 bg-green-100 text-green-800'
        default:
            return 'border-l-8 border-gray-400 bg-gray-100 text-gray-800'
        }
    }


    return (
        <>
            <div style={{ textAlign: 'center', marginTop: 10 }}>
                <h2 className="text-lg font-semibold text-gray-800 mt-auto">
                    Casos Filtrados desde el {start.toLocaleDateString()} hasta el {end.toLocaleDateString()}
                </h2>
            </div>

            <div className={styles.tableContainer}>
                <div className="dataTableCustom mb-5">
                    <DataTable value={Array.isArray(listCases) ? listCases : []}>
                        <Column field="casoId" header="Caso" />
                        <Column field="sop_fecha" header="fecha" />
                        <Column field="usuario" header="Usuario" />
                        <Column field="agente" header="Agente" />
                        <Column field="ctc_nombre" header="Categoría" />
                        <Column field="tca_nombre" header="Tipo" />
                        <Column field="eca_nombre" header="Estado" />
                        <Column header="Acciones" body={(rowData) => renderActions(rowData.casoId)} />
                    </DataTable>
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'right' }}>
                <Button
                    onClick={() => router.push('/administrador_casos')}
                    className={styles.filterButton}
                >
                    <BackIcon style={{ color: '#fff' }} />
                    Volver al panel
                </Button>
            </div>

            <Dialog
                header={
                    selectedCaso ? (
                        <div className="flex flex-wrap items-center gap-3 px-3 pt-3"> 
                            <span className="text-lg font-semibold"> 📋 Información del Caso No. </span>
                            <span className="bg-red-600 text-white px-3 py-1 border-round text-400 font-bold">
                                {selectedCaso.casoId}
                            </span>
                        </div>
                    ) : (
                        <div className="px-4 pt-4 text-lg font-semibold">Detalle del Caso</div>
                    )
                }
                visible={isModalVisible}
                style={{ width: '50vw' }}
                modal
                onHide={() => setIsModalVisible(false)}
            >
                {selectedCaso ? (
                    <div className="overflow-x-auto px-1 py-1" style={{ margin: '8px', padding: '8px' }}>
                        <table className="w-full table-auto border-collapse" style={{ width: '100%', height: 'auto' }}>
                            <tbody>
                                <tr>
                                    <th className="px-2 py-2" style={{ textAlign: 'left' }}>📅 Fecha y hora </th>
                                    <td className="px-2 py-2"> {selectedCaso.sop_fecha}</td>
                                    <th className="px-2 py-2" style={{ textAlign: 'left' }}>📊 Estado </th>
                                    <td className="px-2 py-2">
                                        <div className={`p-1 mb-1 rounded shadow-sm ${getEstadoStyle(selectedCaso.eca_nombre)}`}>
                                            <p className="text-lg font-bold">{selectedCaso.eca_nombre}</p>
                                        </div>

                                    </td>
                                </tr>
                                <tr>
                                    <td colSpan="4" className="h-3"><hr /></td>
                                </tr>
                                <tr className="bg-gray-100">
                                    <th className="px-2 py-2" style={{ textAlign: 'left' }}>👤 Usuario </th>
                                    <td className="px-2 py-2" colSpan={3}> {selectedCaso.usuario}</td>
                                </tr>
                                <tr>
                                    <td colSpan="4" className="h-3"></td>
                                </tr>
                                <tr>
                                    <th className="px-2 py-2" style={{ textAlign: 'left' }}>🏢 Centro / Regional </th>
                                    <td className="px-2 py-2" colSpan={3}> {selectedCaso.centro}</td>
                                </tr>
                                <tr>
                                    <td colSpan="4" className="h-3"></td>
                                </tr>
                                <tr className="bg-gray-100">
                                    <th className="px-2 py-2" style={{ textAlign: 'left' }}>📂 Categoría </th>
                                    <td> {selectedCaso.ctc_nombre}</td>
                                    <th className="px-2 py-2" style={{ textAlign: 'left' }}>🛠️ Herramienta </th>
                                    <td> {selectedCaso.her_nombre}</td>
                                </tr>
                                <tr>
                                    <td colSpan="4" className="h-3"></td>
                                </tr>
                                <tr>
                                    <th className="px-2 py-2" style={{ textAlign: 'left' }}>📌 Tipo </th>
                                    <td className="px-2 py-2" colSpan={3}> {selectedCaso.tca_nombre}</td>
                                </tr>
                                <tr>
                                    <td colSpan="4" className="h-3"></td>
                                </tr>
                                <tr className="bg-gray-100">
                                    <th className="px-2 py-2" style={{ textAlign: 'left' }}>👨‍💼 Agente </th>
                                    <td className="px-2 py-2" colSpan={3}> {selectedCaso.agente}</td>
                                </tr>
                                <tr>
                                    <td colSpan="4" className="h-3"></td>
                                </tr>
                                <tr>
                                    <th className="px-2 py-2" style={{ textAlign: 'left' }}>📧 Email institucional </th>
                                    <td className="px-2 py-2" colSpan={3}> {selectedCaso.emailInstitucional}</td>
                                </tr>
                                <tr>
                                    <td colSpan="4" className="h-3"></td>
                                </tr>
                                <tr className="bg-gray-100">
                                    <th className="px-2 py-2" style={{ textAlign: 'left' }}>🏷️ Rol Institucional </th>
                                    <td className="px-2 py-2"> {selectedCaso.rolin_nombre}</td>
                                    <th className="px-2 py-2" style={{ textAlign: 'left' }}>🪪 Tipo Vinculación </th>
                                    <td className="px-2 py-2"> {selectedCaso.tipoVinculacion}</td>
                                </tr>
                                <tr>
                                    <td colSpan="4" className="h-3"><hr /></td>
                                </tr>
                                <tr>
                                    <th className="bg-gray-100 px-2 py-2 align-top" style={{ textAlign: 'left' }}>📝 Descripción </th>
                                    <td className="px-2 py-2" colSpan={3}>
                                        <div dangerouslySetInnerHTML={{ __html: selectedCaso.sop_descripcion }} />
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <p className="p-4 text-gray-600">No hay datos del caso.</p>
                )}
            </Dialog>


        </>
    )
}

ListCasesByState.propTypes = {
    infoPage: PropTypes.object
}

export default ListCasesByState