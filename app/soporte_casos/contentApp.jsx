'use client'

import { useContext } from 'react'
import PropTypes from 'prop-types'
import Link from 'next/link'
import SideBarLeft from '@/components/shared/sideBarLeft/sideBarLeft'
import Content from '@/components/shared/content/content'
import stylesSideBar from '@/components/shared/sideBarLeft/sideBarLeft.module.css'
import ProtectedRoute from '@/components/protectedRoute/protectedRoute'
import AppContext from '@/context/appContext'

const ContentApp = ({ children }) => {

    //* context
    const { appState } = useContext(AppContext.Context)
    const { userInfo } = appState

    //* renders
    return (
        <ProtectedRoute>
            <>
                <SideBarLeft>
                    <li className={stylesSideBar.title}><h3>Gestión de casos de soporte</h3></li>
                    {
                        ((userInfo.role === 'Soporte' || userInfo.levelAccessRolIntitutional === 'ROOT') && <li className={stylesSideBar.item}><Link href="/soporte_casos">Inicio</Link></li>)
                    }
                    {
                        
                        ((userInfo.role === 'Soporte' || userInfo.levelAccessRolIntitutional === 'ROOT') && <li className={stylesSideBar.item}><Link href="/soporte_casos/casos_asignados">Gestión de casos asignados</Link></li>)
                    }
                    
                    
                </SideBarLeft>
                <Content title={appState.title}>
                    {children}
                </Content>
            </>
        </ProtectedRoute>
    )
}

ContentApp.propTypes = {
    children: PropTypes.node
}

export default ContentApp