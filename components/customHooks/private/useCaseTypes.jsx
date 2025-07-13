import { useState } from 'react'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'

const useCaseTypes = () => {
    const [caseTypes, setCaseTypes] = useState([])
    const [caseTypesWithFuncionalities, setCaseTypesWithFuncionalities] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)


    const fetchCaseTypesWithFuncionalities = async () => {
        setLoading(true)
        try {
            const { status, message, data } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/soporte/tipoCasos_tipoFuncionalidades`,
                method: 'GET'
            })

            if (status === 'error') {
                setError(message)
                return null
            }

            setCaseTypesWithFuncionalities(data)
            return data
        } catch (err) {
            setError(err.message)
            throw err
        } finally {
            setLoading(false)
        }
    }

    const fetchCaseTypesWithRoles = async () => {
        setLoading(true)
        try {
            const { status, message, data } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/soporte/casos/tipoCasos_modulos`,
                method: 'GET'
            })

            if (status === 'error') {
                setError(message)
                return null
            }

            setCaseTypesWithFuncionalities(data)
            return data
        } catch (err) {
            setError(err.message)
            throw err
        } finally {
            setLoading(false)
        }
    }
    
    const fetchData = async () => {
        setLoading(true)
        try {
            const { status, message, data } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/soporte/type_incidences`,
                method: 'GET'
            })

            if (status === 'error') {
                setError(message)
                return null
            }

            setCaseTypes(data)
            return data
        } catch (err) {
            setError(err.message)
            throw err  // expandiendo el hook al mayor scope
        } finally {
            setLoading(false)
        }
    }

    return { caseTypes, loading, error, fetchData, caseTypesWithFuncionalities, fetchCaseTypesWithFuncionalities, fetchCaseTypesWithRoles }
}

export default useCaseTypes
