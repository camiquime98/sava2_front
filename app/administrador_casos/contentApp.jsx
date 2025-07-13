'use client'

import { useContext } from 'react'
import PropTypes from 'prop-types'

// Componentes
import SideBarLeft from '@/components/shared/sideBarLeft/sideBarLeft'
import Content from '@/components/shared/content/content'
import ProtectedRoute from '@/components/protectedRoute/protectedRoute'
import AppContext from '@/context/appContext'
import { AssignmentInd, NotificationImportant } from '@mui/icons-material'
import ItemMenu from '@/components/shared/sideBarLeft/itemMenu/itemMenu'
import ItemsSubMenu from '@/components/shared/sideBarLeft/itemsSubMenu/itemsSubMenu'

// Estilos
import stylesSideBar from '@/components/shared/sideBarLeft/sideBarLeft.module.css'

// Iconos
import MyCasesIcon from '@mui/icons-material/Style'
import CasesByPeriodIcon from '@mui/icons-material/CalendarMonth'
import MassiveCasesIcon from '@mui/icons-material/Bookmarks'
import SurveysIcon from '@mui/icons-material/Poll'
import StatisticsIcon from '@mui/icons-material/QueryStats'
import EcosystemIcon from '@mui/icons-material/Groups'
import CurriculumManagementIcon from '@mui/icons-material/CastForEducation'
import DigitalSkillsIcon from '@mui/icons-material/DevicesOther'
import PqrsIcon from '@mui/icons-material/Tty'
import SQLQueriesIcon from '@mui/icons-material/QueryBuilder'
import FrequentlyAskedIcon from '@mui/icons-material/QuestionAnswer'
import UserManualIcon from '@mui/icons-material/MenuBook'
import UserManagementIcon from '@mui/icons-material/SwitchAccount'
import DashboardIcon from '@mui/icons-material/Dashboard'
import SettingsSuggestIcon from '@mui/icons-material/SettingsSuggest'
import DashboardCustomizeIcon from '@mui/icons-material/DashboardCustomize'

const ContentApp = ({ children }) => {

    //* context
    const { appState } = useContext(AppContext.Context)

    return (
        <>
            <ProtectedRoute>
                <SideBarLeft>

                    <li className={stylesSideBar.title}><h3>Incidencias LMS</h3></li>

                    <ItemMenu title="Panel Principal" icon={DashboardIcon} href="/administrador_casos/" />
                    <ItemMenu title="Mis Casos" icon={MyCasesIcon} href="/administrador_casos/mis-casos/" />
                    <ItemMenu title="Incidencias por Periodo" icon={CasesByPeriodIcon} href="/administrador_casos/incidencias-periodo/" />

                    <ItemsSubMenu title="Configuración" icon={SettingsSuggestIcon}
                        items={[
                            { href: '/administrador_casos/config-regionales/', titleItem: 'Regionales' },
                            { href: '/administrador_casos/config-centros/', titleItem: 'Centros de Formación' },
                            { href: '/administrador_casos/config-estados-caso/', titleItem: 'Estados Casos LMS' },
                            { href: '/administrador_casos/config-categorias/', titleItem: 'Categorías LMS' },
                            { href: '/administrador_casos/config-herramientas/', titleItem: 'Herramientas LMS' },
                            { href: '/administrador_casos/config-tipos/', titleItem: 'Tipo de Casos LMS' }
                        ]}
                    />
                    <ItemsSubMenu title="Agentes de Soporte" icon={AssignmentInd}
                        items={[
                            { href: '/administrador_casos/', titleItem: 'Agentes Activos' },
                            { href: '/administrador_casos/', titleItem: 'Asignación Masiva' },
                            { href: '/administrador_casos/', titleItem: 'Disponibilidad' },
                            { href: '/administrador_casos/', titleItem: 'Estadísticas' },
                            { href: '/administrador_casos/', titleItem: 'Reasignación de Casos' },
                            { href: '/administrador_casos/', titleItem: 'Resumen Antención' }
                        ]} />
                    <ItemsSubMenu title="Alertas" icon={NotificationImportant}
                        items={[
                            { href: '/administrador_casos/', titleItem: 'Casos sin Atención' },
                            { href: '/administrador_casos/', titleItem: 'Ingresos al Sistema' },
                            { href: '/administrador_casos/', titleItem: 'Tiempos de Atención' }
                        ]} />
                    <ItemsSubMenu title="Casos Masivos" icon={MassiveCasesIcon}
                        items={[
                            { href: '/administrador_casos/', titleItem: 'Disponibles' },
                            { href: '/administrador_casos/', titleItem: 'Reportes' }
                        ]} />
                    <ItemsSubMenu title="Encuestas" icon={SurveysIcon}
                        items={[
                            { href: '/administrador_casos/', titleItem: 'Tipo de Preguntas' },
                            { href: '/administrador_casos/', titleItem: 'Cuestionario' },
                            { href: '/administrador_casos/', titleItem: 'Encuesta' },
                            { href: '/administrador_casos/', titleItem: 'Tabulación' },
                        ]} />
                    <ItemsSubMenu title="Estadísticas" icon={StatisticsIcon}
                        items={[
                            { href: '/administrador_casos/', titleItem: 'Dashboard' },
                            { href: '/administrador_casos/', titleItem: 'Resumen Mensual' },
                            { href: '/administrador_casos/', titleItem: 'Casos por Agente' },
                            { href: '/administrador_casos/', titleItem: 'Casos por Día' },
                            { href: '/administrador_casos/', titleItem: 'Casos por Hora del Día' },
                            { href: '/administrador_casos/', titleItem: 'Casos por Tipo' },
                            { href: '/administrador_casos/', titleItem: 'Casos por Herramienta' },
                            { href: '/administrador_casos/', titleItem: 'Casos por Programa' },
                            { href: '/administrador_casos/', titleItem: 'Casos por Centro' },
                            { href: '/administrador_casos/', titleItem: 'Casos por Usuario' },
                            { href: '/administrador_casos/', titleItem: 'Tiempos de Gestión' },
                        ]} />

                    <li className={stylesSideBar.title}><h3>Seguimiento</h3></li>
                    <ItemsSubMenu title="Ecosistema" icon={EcosystemIcon}
                        items={[
                            { href: '/administrador_casos/', titleItem: 'Categorias' },
                            { href: '/administrador_casos/', titleItem: 'Estados' },
                            { href: '/administrador_casos/', titleItem: 'Agentes' },
                            { href: '/administrador_casos/', titleItem: 'Casos' },
                            { href: '/administrador_casos/', titleItem: 'Reportes' }
                        ]}
                    />
                    <ItemsSubMenu title="Gestión Curricular" icon={CurriculumManagementIcon}
                        items={[
                            { href: '/administrador_casos/', titleItem: 'Redes Tecnológicas' },
                            { href: '/administrador_casos/', titleItem: 'Familias' },
                            { href: '/administrador_casos/', titleItem: 'Programas' },
                            { href: '/administrador_casos/', titleItem: 'Semillas' },
                            { href: '/administrador_casos/', titleItem: 'Demos' },
                            { href: '/administrador_casos/', titleItem: 'Reportes' }
                        ]}
                    />
                    <ItemsSubMenu title="Habilidades digitales" icon={DigitalSkillsIcon}
                        items={[
                            { href: '/administrador_casos/', titleItem: 'Solicitudes' },
                            { href: '/administrador_casos/', titleItem: 'Reportes' }
                        ]}
                    />
                    <ItemsSubMenu title="PQRS" icon={PqrsIcon}
                        items={[
                            { href: '/administrador_casos/', titleItem: 'Plantillas' },
                            { href: '/administrador_casos/', titleItem: 'Asignación' },
                            { href: '/administrador_casos/', titleItem: 'Estadísticas' },
                            { href: '/administrador_casos/', titleItem: 'Reportes' }
                        ]} />

                    <li className={stylesSideBar.title}><h3> Herramientas</h3></li>
                    <ItemsSubMenu title="Consultas SQL" icon={SQLQueriesIcon}
                        items={[
                            { href: '/administrador_casos/', titleItem: 'SOFIA Plus' },
                            { href: '/administrador_casos/', titleItem: 'SAVA' }
                        ]}
                    />
                    <ItemsSubMenu title="Preguntas Frecuentes" icon={FrequentlyAskedIcon}
                        items={[
                            { href: '/administrador_casos/', titleItem: 'Categorías' },
                            { href: '/administrador_casos/', titleItem: 'Artículos' },
                            { href: '/administrador_casos/', titleItem: 'Publicaciones' }
                        ]}
                    />
                    <ItemsSubMenu title="Publicaciones SAVA" icon={DashboardCustomizeIcon}
                        items={[
                            { href: '/administrador_casos/', titleItem: 'Externas' },
                            { href: '/administrador_casos/', titleItem: 'Internas' },
                            { href: '/administrador_casos/', titleItem: 'Banners' }
                        ]}
                    />

                    <ItemMenu title="Gestión de Documentos" icon={UserManagementIcon} href="/administrador_casos/" />
                    <ItemMenu title="Manuales de Usuario" icon={UserManualIcon} href="/administrador_casos/" />

                </SideBarLeft>
                <Content title={appState.title}>
                    {children}
                </Content>
            </ProtectedRoute>
        </>
    )
}

ContentApp.propTypes = {
    children: PropTypes.node
}

export default ContentApp