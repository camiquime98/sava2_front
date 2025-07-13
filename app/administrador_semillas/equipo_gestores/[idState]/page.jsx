import PropTypes from 'prop-types'
import ContentPage from './contentPage'
import StylesPage from './contentPage.module.css'

export const metadata = {
    title: 'Roles institucionales - editar',
    description: 'Edición de un rol institucional'
}

const UpdateGestorTeamPage = ({ params }) => {
    return (
        <div className={StylesPage.content}>
            <ContentPage rowState={params} />
        </div>
    )
}

UpdateGestorTeamPage.propTypes = {
    params: PropTypes.object
}

export default UpdateGestorTeamPage