import { useState } from 'react'
import ConsumerAPI from '@/components/shared/consumerAPI/consumerAPI'

const useCaseStates = () => {
    const [caseStates, setCaseStates] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    const fetchData = async () => {
        setLoading(true)
        try {
            const { status, message, data } = await ConsumerAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/soporte/type_states`,
                method:'GET'
            })

            if (status === 'error') {
                setError(message)
                return null 
            }

            setCaseStates(data)
            return data  
        } catch (err) {
            setError(err.message)
            throw err  // expandiendo el hook al mayor scope
        } finally {
            setLoading(false)
        }
    }

    return { caseStates, loading, error, fetchData }
}

export default useCaseStates
