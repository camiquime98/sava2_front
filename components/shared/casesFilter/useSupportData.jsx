import { useState, useEffect } from 'react'
import useRegionales from '@/components/customHooks/public/useRegionales'
import useCaseStates from '@/components/customHooks/private/useCaseStates'
import useCaseTypes from '@/components/customHooks/private/useCaseTypes'


const useSupportData = () => {
    const { regionalesWithCentros, fetchRegionalsWithCenters: fetchRegionalsWithCenters } = useRegionales()
    const { caseStates, fetchData: fetchCaseStates } = useCaseStates()
    const { caseTypesWithFuncionalities, fetchCaseTypesWithFuncionalities: fetchCaseTypesWithFuncionalities } = useCaseTypes()

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        const fetchAllData = async () => {
            setLoading(true)
            try {
                await Promise.all([fetchRegionalsWithCenters(), fetchCaseTypesWithFuncionalities()])
            } catch (err) {
                setError(err.message)
            }
            try {
                await fetchCaseStates()
            } catch (err) {
                setError(err.message)
            }

            setLoading(false)
        }

        fetchAllData()
    }, [])

    return {
        regionalesWithCentros, caseStates, caseTypesWithFuncionalities, loading, error
    }
}

export default useSupportData
