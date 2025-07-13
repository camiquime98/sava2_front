import { useState, useEffect, useContext } from 'react'
import PropTypes from 'prop-types'
import DescriptionIcon from '@mui/icons-material/Description'
import { Dropdown } from 'primereact/dropdown'
import stylesPage from './filterComponent.module.css'
import useSupportData from './useSupportData'
import AppContext from '@/context/appContext'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'
import { Calendar } from 'primereact/calendar'
import Swal from 'sweetalert2'
import GenerateCSV from '@/components/shared/generateCSV/genertateCSV'

const FilterComponent = ({  isAssigned, caseFilters, setLazyParams, setCaseFilters,  onFiltersApplied, setSearchValue}) => {
    
    const { regionalesWithCentros, caseStates, caseTypesWithFuncionalities, loading } = useSupportData()
    const { showLoader } = useContext(AppContext.Context)

    const defaultValues = {
        fecha_problema_inicio: '',
        fecha_problema_fin: '',
        tipo_caso: '',
        tipo_funcionalidad: '',
        regional: '',
        centro: '',
        estado_caso: '',
        search: ''
    }

    const [inputsValues, setInputsValues] = useState({
        ...defaultValues,
        ...caseFilters
    })
    const [filteredCentros, setFilteredCentros] = useState([])
    const [filteredFuncionalidades, setFilteredFuncionalidades] = useState([])

    

    useEffect(() => {
        if (regionalesWithCentros.length > 0 && inputsValues.regional) {
            const selectedRegional = regionalesWithCentros.find(reg => reg.code === parseInt(inputsValues.regional))
            setFilteredCentros(selectedRegional ? selectedRegional.centros : [])
        } else {
            setFilteredCentros([])
        }

        if (caseTypesWithFuncionalities.length > 0 && inputsValues.tipo_caso) {
            const selectedTipoCaso = caseTypesWithFuncionalities.find(tc => tc.code === parseInt(inputsValues.tipo_caso))
            setFilteredFuncionalidades(selectedTipoCaso ? selectedTipoCaso.funcionalidades : [])
        } else {
            setFilteredFuncionalidades([])
        }

        if (caseStates.length > 0 && inputsValues.estado_caso) {
            const selectedEstadoCaso = caseStates.find(ec => ec.code === parseInt(inputsValues.estado_caso))
            setInputsValues(prevValues => ({
                ...prevValues,
                estado_caso: selectedEstadoCaso ? selectedEstadoCaso.code : ''
            }))
        }
    }, [inputsValues.regional, inputsValues.tipo_caso, regionalesWithCentros, caseTypesWithFuncionalities, caseStates])


    useEffect(() => {

        setInputsValues({
            ...inputsValues,
            search: caseFilters.search 
        })
    }, [caseFilters.search])

    const handleChange = (e) => {
        const { name, value } = e.target
        setInputsValues((prevValues) => {
            const newValues = { ...prevValues, [name]: value }
            if (name === 'tipo_caso') newValues.tipo_funcionalidad = ''
            if (name === 'regional') newValues.centro = ''
            if (name === 'fecha_problema_inicio' || name === 'fecha_problema_fin') {
                newValues[name] = value.toISOString().split('T')[0]

            }

            return newValues
        })
    }

    const resetFilter = () => {
        // Reiniciar valores del estado
        setInputsValues(defaultValues)
        setSearchValue('')

    }

    const loadInfoCsv = async () => {

        Swal.fire({
            title: 'Generando reporte...',
            text: 'Por favor, espere mientras generamos su reporte.',
            allowOutsideClick: false,
            allowEscapeKey: false,
            didOpen: () => {
                Swal.showLoading()
            }
        })

        const body = {
            isAssigned,
            ...caseFilters,
        }
        let endPoint = `${process.env.NEXT_PUBLIC_API_URL}/soporte/casos/soporte_casos_asignados_reporte`

        const { status, message, data } = await ConsumerAPI({
            url: endPoint,
            method: 'POST',
            body: body,
        })

        if (status === 'error') {
            console.log(message)
            return false
        }

        Swal.close()
        return data
    }
    const getFilterReport = async () => {


        const dataFetched = await loadInfoCsv()
        if (dataFetched && dataFetched.length > 0) {
            GenerateCSV({
                // data: dataFetched[i],
                data: dataFetched,
                fileName: 'Reporte_Casos_Asignados',
                textSuccess: 'Reporte de Casos asignados generados',
                textErrorEmpty: 'No se hallan registros disponibles para los casos filtrados.'
            })
            Swal.fire({
                icon: 'success',
                title: '¡Reporte generado!',
                text: 'El reporte se ha generado exitosamente.',
            })

        } else {
            Swal.fire({
                icon: 'warning',
                title: 'Sin datos',
                text: 'No se encontraron registros de casos acorde al filtro.',
            })
        }

    }

    const obtainSpecificCases = async () => {
        try {
            showLoader(true)

            // Actualizar los filtros
            setCaseFilters(prev => ({ ...prev, ...inputsValues }))
            
            // Reiniciar la paginación
            setLazyParams(prev => ({ ...prev, first: 0 }))
            
            // Indicar que se necesita recargar datos (agregar este prop a las props que recibe el componente)
            onFiltersApplied(false)
        }
        catch (e) {
            console.log('error: ', e)
        } finally {
            showLoader(false)
        }
    }


    return (
        <>
            {loading && <div className={stylesPage.filterContainer}>Cargando filtro...</div>}
            {!loading && (
                <div className={stylesPage.filterContainerActive} >
                    {/* Título */}
                    <div style={{ marginBottom: '20px' }}>
                        <h2 className={stylesPage.titleFilter}>
                            <DescriptionIcon /> Filtro
                        </h2>
                    </div>

                    {/* Primera fila: Fecha Inicio y Fecha Fin */}
                    <div className={stylesPage.calendarContainer} >
                        <div className={stylesPage.calendarInput}>
                            <label className={stylesPage.labelInput}>Fecha Inicio:</label>
                            <Calendar
                                className={stylesPage.customedInput}
                                name="fecha_problema_inicio"
                                onChange={handleChange}
                                value={inputsValues.fecha_problema_inicio ? new Date(inputsValues.fecha_problema_inicio + 'T00:00:00') : null}
                                showIcon
                            />
                        </div>

                        <div className={stylesPage.calendarInput}>
                            <label className={stylesPage.labelInput} >Fecha Fin:</label>
                            <Calendar
                                className={stylesPage.customedInput}
                                name="fecha_problema_fin"
                                onChange={handleChange}
                                value={inputsValues.fecha_problema_fin ? new Date(inputsValues.fecha_problema_fin + 'T00:00:00') : null}
                                showIcon
                            />
                        </div>
                    </div>

                    {/* Dropdowns en cuadrícula */}
                    <div className={stylesPage.dpContainer}>
                        <div className={stylesPage.dpColumn}>
                            <label>Tipo de caso:</label>
                            <Dropdown
                                name="tipo_caso"
                                value={inputsValues.tipo_caso}
                                options={caseTypesWithFuncionalities.map(({ code, name }) => ({ label: name, value: code }))}
                                onChange={handleChange}
                                placeholder="Seleccione..."
                                className={stylesPage.dpDown}
                            />
                        </div>

                        <div className={stylesPage.dpColumn}>
                            <label>Funcionalidad asociada:</label>
                            <Dropdown
                                name="tipo_funcionalidad"
                                value={inputsValues.tipo_funcionalidad}
                                options={filteredFuncionalidades.map(({ code, name }) => ({ label: name, value: code }))}
                                onChange={(e) => handleChange({ target: { name: 'tipo_funcionalidad', value: e.value } })}
                                placeholder="Seleccione..."
                                disabled={!inputsValues.tipo_caso}
                                className={stylesPage.dpDown}
                            />
                        </div>

                        <div className={stylesPage.dpColumn}>
                            <label>Regional:</label>
                            <Dropdown
                                name="regional"
                                value={inputsValues.regional}
                                options={regionalesWithCentros.map(({ code, name }) => ({ label: name, value: code }))}
                                onChange={(e) => handleChange({ target: { name: 'regional', value: e.value } })}
                                placeholder="Seleccione..."
                                className={stylesPage.dpDown}
                            />
                        </div>

                        <div className={stylesPage.dpColumn}>
                            <label>Centro:</label>
                            <Dropdown
                                name="centro"
                                value={inputsValues.centro}
                                options={filteredCentros.map(({ code, name }) => ({ label: name, value: code }))}
                                onChange={(e) => handleChange({ target: { name: 'centro', value: e.value } })}
                                placeholder="Seleccione..."
                                disabled={!inputsValues.regional}
                                className={stylesPage.dpDown}
                            />
                        </div>

                        <div className={stylesPage.dpColumn}>
                            <label>Estado del Caso:</label>

                            <Dropdown
                                className={stylesPage.dpDown}
                                name="estado_caso"
                                value={inputsValues.estado_caso}
                                options={caseStates.map(({ code, name }) => ({ label: name, value: code }))}
                                onChange={handleChange}
                                placeholder="Seleccione..."
                            />
                        </div>

                    </div>
                    <div className={stylesPage.buttonContainer} style={{ display: 'flex', flexDirection: 'row', gap: '5px', justifyContent: 'center' }}>
                        <button
                            onClick={obtainSpecificCases}
                            className={stylesPage.btnSubmit}
                        >
                            Realizar filtros
                        </button>
                        <button
                            onClick={resetFilter}
                            className={stylesPage.btnSubmit}
                        >
                            Borrar filtros
                        </button>
                        <button
                            onClick={getFilterReport}
                            className={stylesPage.btnSubmit}
                        >
                            Generar reporte
                        </button>
                    </div>
                </div>
            )}
        </>
    )
}

FilterComponent.propTypes = {
    setListSupportCases: PropTypes.func.isRequired,
    isAssigned: PropTypes.bool.isRequired,
    caseFilters: PropTypes.shape({
        fecha_problema_inicio: PropTypes.string,
        fecha_problema_fin: PropTypes.string,
        tipo_caso: PropTypes.string,
        tipo_funcionalidad: PropTypes.string,
        regional: PropTypes.string,
        centro: PropTypes.string,
        estado_caso: PropTypes.string,
        search: PropTypes.string
    }),
    setLazyParams: PropTypes.func.isRequired,
    lazyParams: PropTypes.shape({
        first: PropTypes.number,
        rows: PropTypes.number
    }).isRequired,
    setCaseFilters: PropTypes.func.isRequired,
    onFiltersApplied: PropTypes.func.isRequired,
    setSearchValue: PropTypes.func.isRequired
}

export default FilterComponent
