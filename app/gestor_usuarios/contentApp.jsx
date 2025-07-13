'use client'

import { useContext } from 'react'
import PropTypes from 'prop-types'
import SideBarLeft from '@/components/shared/sideBarLeft/sideBarLeft'
import Content from '@/components/shared/content/content'
import stylesSideBar from '@/components/shared/sideBarLeft/sideBarLeft.module.css'
import ProtectedRoute from '@/components/protectedRoute/protectedRoute'
import AppContext from '@/context/appContext'
import PersonAddIcon from '@mui/icons-material/PersonAdd'
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted'
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts'
import ItemMenu from '@/components/shared/sideBarLeft/itemMenu/itemMenu'

const ContentApp = ({ children }) => {

    //* context
    const { appState } = useContext(AppContext.Context)
    const { userInfo } = appState

    //* renders
    return (
        <ProtectedRoute>
            <>
                <SideBarLeft>
                    <li className={stylesSideBar.title}><h3>Gestión de usuarios</h3></li>
                    <ItemMenu title="Nuevo Usuario" icon={PersonAddIcon} href="/gestor_usuarios/crear" />
                    <ItemMenu title="Listado de Usuarios" icon={FormatListBulletedIcon} href="/gestor_usuarios" />
                    {(userInfo.levelAccessRolIntitutional === 'ROOT' && <ItemMenu title="Gestión roles institucionales" icon={ManageAccountsIcon} href="/gestor_usuarios/roles_institucionales" />)}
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