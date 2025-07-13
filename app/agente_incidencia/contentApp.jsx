'use client'
import { useContext } from 'react'
import PropTypes from 'prop-types'
import SideBarLeft from '@/components/shared/sideBarLeft/sideBarLeft'
import Content from '@/components/shared/content/content'
import stylesSideBar from '@/components/shared/sideBarLeft/sideBarLeft.module.css'
import ProtectedRoute from '@/components/protectedRoute/protectedRoute'
import AppContext from '@/context/appContext'
import { 
    MedicalServices as CasesIcon, 
    TableChart as TableChartIcon
} from '@mui/icons-material'
import ItemMenu from '@/components/shared/sideBarLeft/itemMenu/itemMenu'
import DashboardIcon from '@mui/icons-material/Dashboard'

const ContentApp = ({ children }) => {
    //* context
    const { appState } = useContext(AppContext.Context)
    
    //* renders
    return (
        <ProtectedRoute>
            <>
                <SideBarLeft>
                    <li className={stylesSideBar.title}><h3> Agente de incidencias LMS </h3></li>
                   
                    <ItemMenu 
                        title="Casos LMS Asignados" 
                        icon={DashboardIcon} 
                        href="/agente_incidencia" 
                    />
                    
                    <ItemMenu 
                        title="Casos por Período" 
                        icon={TableChartIcon} 
                        href="/agente_incidencia/incidencias-periodo" 
                    />

                    <ItemMenu 
                        title="Alertas Tickets" 
                        icon={TableChartIcon} 
                        href="/agente_incidencia/alerta_tickets" 
                    />
                    
                    <ItemMenu 
                        title="Preguntas Frecuentes" 
                        icon={CasesIcon} 
                        href="/agente_incidencia/preguntas_frecuentes" 
                    />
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