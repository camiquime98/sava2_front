
import styles from './header.module.css'
import Image from 'next/image'
import Logo_direccion from '@/images/logos/Logo_direccion_de_formacion_profesional.png'
import Logo from '@/images/logos/logo_sena.png'



const Header = () => {
    return(
        <header className={styles['header']}>
            <div className={styles['header-border']}>
            </div>
            <nav className={styles.nav}>
                <div className={styles.navLogoLeft}>
                    <Image src={Logo_direccion} alt='Logo direccion de formacion profesional' width={0} height={80} />
                </div>
                <div className={styles.navLogoRight}>
                    <Image src={Logo} alt='Logo SENA' width={130} height={60} />
                </div>
            </nav>
        </header>
    )
}

export default Header