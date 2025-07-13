import { useState } from 'react'
import ConsumerPublicAPI from '@/components/shared/consumerAPI/consumerPublicAPI'

const useCentros = () => {
    const [centros, setCentros] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    const fetchDataByRegionalId = async (regionalId) => {
        setLoading(true)
        try {
            const { status, message, data } = await ConsumerPublicAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/soporte/regional_centros/${regionalId}`,
                method:'GET'
            })

            if (status === 'error') {
                setError(message)
                return null 
            }

            setCentros(data)
            return data  
        } catch (err) {
            setError(err.message)
            throw err  // expandiendo el hook al mayor scope
        } finally {
            setLoading(false)
        }
    }

    return { centros, loading, error, fetchDataByRegionalId }
}

export default useCentros
