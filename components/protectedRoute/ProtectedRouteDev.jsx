'use client'

import { useContext, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import PropTypes from 'prop-types'
import SaveRoute from './saveRoute'
import GetRoute from './getRoute'
import consumerPublicAPI from '@/components/shared/consumerAPI/consumerPublicAPI'
import AppContext from '@/context/appContext'


const ProtectedRoute = ({ children, autoRedirection }) => {
    const { appState, changeUserInfo, changeAuthContext } = useContext(AppContext.Context)
    const { authContext } = appState
    const router = useRouter()
    const currentUrl = usePathname()

    //* efectts 
    useEffect(() => {
        loadUserInfo()
    }, [])

    const loadUserInfo = async () => {

        const { isLogged, route, title, user, role } = await GetRoute()

        if (isLogged == undefined) {
            SaveRoute({
                isLogged: 'false',
                user: 'false',
                token: 'false',
            })
            router.push('/login')
            return false
        }

        if (isLogged == 'false' && user == 'false') {
            router.push('/login')
            return false
        }

        const { data, status } = await consumerPublicAPI({ url: `${process.env.NEXT_PUBLIC_API_URL}/login/userInfo/${user}` })

        if (status == 'error') {
            SaveRoute({
                islogged: 'false',
                user: 'false',
                token: 'false',
            })
            router.push('/login')
            return false
        }

        if (title == 'Login') {
            changeUserInfo({
                name: data.name,
                email: data.email,
                role: data.role.role,
                module: data.module,
                id: data.id,
                roles: data.roles,
                hasRolIntitutional: data.has_rol_intitutional,
                nameRolIntitutional: data.rol_intitutional,
                levelAccessRolIntitutional: data.rol_intitutional_level_access,
                nameImage: data.name_image
            })

            changeAuthContext({
                token: '',
                user: '',
                isLoggedIn: true,
                isLoading: false,
                isError: false,
            })

            router.push(data.module)

            return false
        }

        changeUserInfo({
            name: data.name,
            email: data.email,
            module: data.module,
            role: role,
            id: data.id,
            roles: data.roles,
            hasRolIntitutional: data.has_rol_intitutional,
            nameRolIntitutional: data.rol_intitutional,
            levelAccessRolIntitutional: data.rol_intitutional_level_access,
            nameImage: data.name_image
        })

        changeAuthContext({
            token: '',
            user: '',
            isLoggedIn: true,
            isLoading: false,
            isError: false,
        })

        if (currentUrl.includes('prueba')) {
            return false
        }

        if (autoRedirection || validateRolsUser(data.roles)) {
            router.push(route)
        }
        
        // router.push(route)
        return false
    }

    const validateRolsUser = (roles) => {
        const roleUrl = currentUrl.split('/')[1]
        const role = roles.filter(rol => rol.url == roleUrl)
        return role.length == 0
    }

    //* Render
    if (!authContext.isLoggedIn) {
        return null
    }

    return children
}

ProtectedRoute.propTypes = {
    children: PropTypes.node.isRequired,
    autoRedirection: PropTypes.bool
}


export default ProtectedRoute