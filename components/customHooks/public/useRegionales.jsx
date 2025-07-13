import { useState } from 'react'
import ConsumerPublicAPI from '@/components/shared/consumerAPI/consumerPublicAPI'

const useRegionales = () => {
    const [regionales, setRegionales] = useState([])
    const [regionalesWithCentros, setRegionalesWithCentros] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    const fetchRegionalsWithCenters = async () => {
        setLoading(true)
        try {
            const { status, message, data } = await ConsumerPublicAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/soporte/regionales_centros`,
                method:'GET'
            })

            if (status === 'error') {
                setError(message)
                return null 
            }

            setRegionalesWithCentros(data)
            return data  
        } catch (err) {
            setError(err.message)
            throw err  // expandiendo el hook al mayor scope
        } finally {
            setLoading(false)
        }
    }

    const fetchData = async () => {
        setLoading(true)
        try {
            const { status, message, data } = await ConsumerPublicAPI({
                url: `${process.env.NEXT_PUBLIC_API_URL}/soporte/regionales`,
                method:'GET'
            })

            if (status === 'error') {
                setError(message)
                return null 
            }

            setRegionales(data)
            return data  
        } catch (err) {
            setError(err.message)
            throw err  // expandiendo el hook al mayor scope
        } finally {
            setLoading(false)
        }
    }

    return { regionales, loading, error, fetchData, regionalesWithCentros, fetchRegionalsWithCenters }
}

export default useRegionales
