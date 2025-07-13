import { useState } from 'react'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'

const useCaseFuncionalityTypes = () => {
    const [caseFuncionalityTypes, setCaseFuncionalityTypes] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    const fetchDataByCaseTypeId = async (caseTypeId) => {
        setLoading(true)
        try {
            const { status, message, data } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/soporte/tipo_problemas/${caseTypeId}`,
                method:'GET'
            })

            if (status === 'error') {
                setError(message)
                return null 
            }
            setCaseFuncionalityTypes(data)
            return data  
        } catch (err) {
            setError(err.message)
            throw err  // expandiendo el hook al mayor scope
        } finally {
            setLoading(false)
        }
    }

    return { caseFuncionalityTypes, loading, error, fetchDataByCaseTypeId }
}

export default useCaseFuncionalityTypes
